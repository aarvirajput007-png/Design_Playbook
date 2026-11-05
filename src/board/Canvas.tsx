import { flushSync } from 'react-dom';
import { memo, startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { parseSvg, shapeBox, type ImportedSvg } from './svgImport';
import { VectorEdit, toPixelSpace } from './VectorEdit';
import { PaintHandles, enterCrop } from './PaintHandles';
import { TeamFaces } from './MadeBy';
import { serialize } from './pathdata';
import { anchorAt, commentPos } from './comments';
import { Check, Code2, Columns3, Component, Diamond, LayoutGrid, PanelLeft } from 'lucide-react';
import { ShapeHandles } from './ShapeHandles';
import { ACTIONS, keyLabel, runAction, zoomAt, type EditorCtx } from './actions';
import {
  absBox,
  absPos,
  gridGeometry,
  ancestors,
  createInstance,
  dupForDrag,
  duplicate,
  hitTest,
  inAutoLayout,
  insideInstance,
  isPageId,
  makeNode,
  nodesInRect,
  reparent,
  resizeChildrenProportionally,
  applyConstraints,
  scaleSubtree,
  setProps,
  solid,
  toLocal,
  topmost,
  uid,
  nextName,
  baseName,
  unionBox,
  type Draft,
  fitSet,
  variantProps,
} from './doc';
import { NodeView } from './render';
import { useCamera, type Camera } from './store';
import { hotspots, navigations, newReaction, overlayActions, patchAction, protoMode, protoUI, reactionsOf, retarget, useProtoMode, useProtoUI } from './proto';
import { OverlayGhost, overlayOf } from './ProtoControls';
import { InteractionCard } from './RightPanel';
import { useFxOpen } from './fxui';
import { useGridUI } from './gridui';
import { screensOf } from './Player';
import { evalNumber, isTextEntry } from './ui';
import { systemDefaults } from './system';
import { gridOf, neighbourGaps, onGrid, roundTo, sizeStats, spacingSnap, spacingStats, type GapMark, type SizeStat } from './spacing';
import { isContainer, isFrameish, type BNode, type BoardDoc, type Box, type NodeType, type Reaction, type Tool } from './types';

const BLUE = '#0D99FF';
const PURPLE = '#9747FF';
const RED = '#F24822';

type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

type Drag =
  | { kind: 'pan'; sx: number; sy: number; cam: { x: number; y: number; zoom: number } }
  | { kind: 'marquee'; px: number; py: number; parent: string; additive: string[] }
  | { kind: 'move'; sx: number; sy: number; px: number; py: number; ids: string[]; started: boolean; alt: boolean; /** ⌥-drag copies that are instances of a main: copy → main */ altFrom?: Record<string, string> }
  | { kind: 'create'; tool: Tool; px: number; py: number; parent: string; id: string | null; build?: (d: Draft, id: string) => void }
  | { kind: 'resize'; handle: Handle; px: number; py: number; ids: string[] }
  | { kind: 'line-end'; end: 0 | 1; id: string }
  | { kind: 'rotate'; ids: string[]; cx: number; cy: number; a0: number }
  | { kind: 'pencil'; pts: [number, number][]; parent: string }
  /** Figma's connection node: dragged from a layer onto a frame, it makes an On click → Navigate to interaction on every
   *  selected layer (`ids`); dragging an existing connection's end (`edit`) re-routes it, or removes it on empty canvas */
  | { kind: 'noodle'; from: string; ids: string[]; side: Side; /** existing connections being re-routed together (dropped on empty canvas: removed) */ edits?: Link[] }
  /** a point of a progressive blur (start or end) dragged on the layer, as Figma's handles */
  | { kind: 'fxpoint'; id: string; effect: string; which: 'start' | 'end' }
  /** a flow label dragged onto another top-level frame moves the starting point; onto empty canvas removes it */
  | { kind: 'flow'; from: string; sx: number; sy: number; started: boolean };

interface PenPt {
  x: number;
  y: number;
  hx: number; // out handle offset
  hy: number;
}

const CREATE_TYPE: Partial<Record<Tool, NodeType>> = {
  FRAME: 'FRAME',
  SECTION: 'SECTION',
  RECTANGLE: 'RECTANGLE',
  ELLIPSE: 'ELLIPSE',
  LINE: 'LINE',
  ARROW: 'ARROW',
  POLYGON: 'POLYGON',
  STAR: 'STAR',
  TEXT: 'TEXT',
  SLICE: 'SLICE',
};

const isTopish = (doc: BoardDoc, n: BNode) => isPageId(doc, n.parent) || doc.nodes[n.parent]?.type === 'SECTION';
const tint = (n?: BNode) => (n && (n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'COMPONENT_SET') ? PURPLE : BLUE);

/** Figma's click rule: top-level frames and sections are see-through; groups and nested frames need a double-click (or ⌘). */
export function resolveTarget(doc: BoardDoc, chain: string[], selection: string[], deep: boolean): string | null {
  if (!chain.length) return null;
  if (deep) return chain[chain.length - 1];
  const ctx = new Set<string>();
  for (const s of selection) {
    if (!doc.nodes[s]) continue;
    for (const a of ancestors(doc, s)) ctx.add(a);
  }
  let i = 0;
  while (i < chain.length - 1) {
    const n = doc.nodes[chain[i]];
    const open = n.type === 'SECTION' || (isFrameish(n) && n.type !== 'INSTANCE' && isTopish(doc, n)) || ctx.has(n.id);
    if (!open) break;
    i++;
  }
  return chain[i];
}

/** The frame a point lands in. A component set only takes main components (they become variants, like Figma);
 *  for anything else the point falls through the set to the page, never into a variant. */
function containerAt(doc: BoardDoc, pageId: string, px: number, py: number, exclude: Set<string>, sectionsOnly = false, allowSet = false): string {
  const page = doc.pages.find((p) => p.id === pageId)!;
  let found = pageId;
  const visit = (ids: string[]) => {
    for (let i = ids.length - 1; i >= 0; i--) {
      const n = doc.nodes[ids[i]];
      if (!n || exclude.has(n.id) || !n.visible) continue;
      const ok = sectionsOnly ? n.type === 'SECTION' : (isFrameish(n) || n.type === 'SECTION') && n.type !== 'INSTANCE' && n.type !== 'COMPONENT_SET';
      const okSet = !sectionsOnly && n.type === 'COMPONENT_SET';
      if (!(ok || okSet) || n.locked) continue;
      const l = toLocal(doc, n.id, px, py);
      if (l.x >= 0 && l.y >= 0 && l.x <= n.w && l.y <= n.h) {
        if (okSet) {
          if (allowSet) found = n.id;
          return;
        }
        found = n.id;
        visit(n.children);
        return;
      }
    }
  };
  visit(page.children);
  return found;
}

/** Where a drag of these layers can land: a variant stays in its set while the pointer is over the set (the set
 *  fits it on drop) and leaves it as a component of its own otherwise (Figma); a main component may be dropped
 *  into a set; everything else goes to the frame under the pointer. */
function dropContainerAt(doc: BoardDoc, pageId: string, px: number, py: number, ids: string[], altFrom?: Record<string, string>): string {
  const first = doc.nodes[ids[0]];
  if (first && doc.nodes[first.parent]?.type === 'COMPONENT_SET') {
    const b = absBox(doc, first.parent);
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return first.parent;
    const out = containerAt(doc, pageId, px, py, new Set([...ids, first.parent]), false, false);
    return out === first.parent ? first.parent : out;
  }
  // mains may land in a set; so may the ⌥-drag copy of a variant (it becomes a variant again)
  const intoSet = ids.every((i) => doc.nodes[i]?.type === 'COMPONENT' || (altFrom && altFrom[i] && doc.nodes[doc.nodes[altFrom[i]]?.parent]?.type === 'COMPONENT_SET'));
  return containerAt(doc, pageId, px, py, new Set(ids), false, intoSet);
}

function corners(doc: BoardDoc, id: string): [number, number][] {
  const n = doc.nodes[id];
  const p = absPos(doc, id);
  const h = n.type === 'LINE' || n.type === 'ARROW' ? 0 : n.h;
  const pts: [number, number][] = [
    [0, 0],
    [n.w, 0],
    [n.w, h],
    [0, h],
  ];
  const a = (n.rotation * Math.PI) / 180;
  const cx = n.w / 2;
  const cy = h / 2;
  return pts.map(([x, y]) => [p.x + cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), p.y + cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
}

function lineEnds(doc: BoardDoc, id: string): [[number, number], [number, number]] {
  const c = corners(doc, id);
  return [c[0], c[1]];
}

const CURSOR: Record<Handle, string> = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
function rotatedCursor(h: Handle, rot: number): string {
  const order: Handle[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
  const i = (order.indexOf(h) + Math.round((((rot % 360) + 360) % 360) / 45)) % 8;
  return CURSOR[order[i]];
}

export function Canvas({ ctx, onContextMenu, renaming, setRenaming }: { ctx: EditorCtx; onContextMenu: (x: number, y: number, at: { x: number; y: number }) => void; renaming: string | null; setRenaming: (id: string | null) => void }) {
  const st = ctx.store;
  const { doc, selection, tool } = st;
  // `cam` is the camera the screen-space overlays were last drawn for. A zoom redraws them every frame;
  // a pan only slides them (and the page) by transform, then redraws once when the pan stops — see onCamera.
  const [cam, setDrawnCam] = useState<Camera>(() => st.getCamera());
  /** the camera of the overlays now on screen (set on commit: a render in progress isn't on screen yet) */
  const drawnRef = useRef(cam);
  const page = doc.pages.find((p) => p.id === st.pageId) ?? doc.pages[0];
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const drag = useRef<Drag | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [marquee, setMarquee] = useState<Box | null>(null);
  /** a connection being dragged from a layer's node: cursor in page space and the frame under it */
  const [noodle, setNoodle] = useState<{ from: string; x: number; y: number; target: string | null; side: Side; edits?: Link[] } | null>(null);
  /** connections selected on the canvas (click, ⇧-click, or a marquee across them): moved, re-routed or deleted together */
  const [linkSel, setLinkSel] = useState<Link[]>([]);
  /** Figma's vector edit mode: the vector whose points are being edited */
  const [vedit, setVedit] = useState<string | null>(null);
  useEffect(() => {
    if (vedit && !st.selection.includes(vedit)) setVedit(null);
  }, [vedit, st.selection]);
  const linkSelRef = useRef(linkSel);
  linkSelRef.current = linkSel;
  /** where the Interaction card was dragged to (screen px), until another connection is focused */
  const [cardPos, setCardPos] = useState<{ x: number; y: number } | null>(null);
  const cardDrag = useRef<{ sx: number; sy: number; x: number; y: number } | null>(null);

  /** which edge of the hovered / selected layer carries the connection node: the one nearest the cursor (Figma) */
  const [nodeSide, setNodeSide] = useState<Side>('r');
  const pui = useProtoUI();
  const fxOpen = useFxOpen();
  // the card's dragged position lasts until another connection is focused
  useEffect(() => setCardPos(null), [pui.focus, pui.focusSeq]);
  const [flowDrag, setFlowDrag] = useState<{ from: string; x: number; y: number; target: string | null } | null>(null);
  const [guides, setGuides] = useState<{ x?: number[]; y?: number[]; lines: [number, number, number, number][] }>({ lines: [] });
  const [insertLine, setInsertLine] = useState<[number, number, number, number] | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const proto = useProtoMode();
  const [space, setSpace] = useState(false);
  const [alt, setAlt] = useState(false);
  const [panning, setPanning] = useState(false);
  const [pen, setPen] = useState<{ pts: PenPt[]; parent: string; cursor: [number, number] | null } | null>(null);
  const [pencil, setPencil] = useState<[number, number][] | null>(null);
  const [moving, setMoving] = useState(false);
  const [draftComment, setDraftComment] = useState<{ x: number; y: number } | null>(null);
  const [openComment, setOpenComment] = useState<string | null>(null);
  const view = st.view;
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const [pointerTick, setPointerTick] = useState(0);
  const [gapMarks, setGapMarks] = useState<GapMark[]>([]);
  const [sizeHint, setSizeHint] = useState<string | null>(null);
  // what the file already uses, worked out once when a drag starts
  const spacingMemo = useRef<number[]>([]);
  const spacingCount = useRef<Map<number, number>>(new Map());
  const sizeMemo = useRef<SizeStat[]>([]);
  const remember = () => {
    const stats = spacingStats(st.docRef.current);
    spacingMemo.current = stats.filter((x) => x.count >= 2).map((x) => x.v);
    spacingCount.current = new Map(stats.map((x) => [x.v, x.count]));
    sizeMemo.current = sizeStats(st.docRef.current);
  };
  // renaming from a frame's name tag on the canvas (⌘R renames in the layers list instead)
  const [labelRename, setLabelRename] = useState<string | null>(null);
  const lastLabelPress = useRef<{ id: string; t: number } | null>(null);
  void renaming;
  void setRenaming;
  const [guideDrag, setGuideDrag] = useState<{ axis: 'x' | 'y'; v: number; id?: string } | null>(null);
  const createdText = useRef<string | null>(null);

  /* ---------- size & first fit ---------- */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const toPage = useCallback(
    (clientX: number, clientY: number) => {
      const r = ref.current!.getBoundingClientRect();
      const c = st.camRef.current;
      return { x: (clientX - r.left - c.x) / c.zoom, y: (clientY - r.top - c.y) / c.zoom, sx: clientX - r.left, sy: clientY - r.top };
    },
    [st.camRef],
  );
  const sx = (x: number) => x * cam.zoom + cam.x;
  const sy = (y: number) => y * cam.zoom + cam.y;

  /* ---------- keys the canvas owns: space-pan, alt-measure, pen finish ---------- */
  const penRef = useRef(pen);
  penRef.current = pen;
  useEffect(() => {
    const typing = (e: KeyboardEvent) => isTextEntry(e.target);
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      // a key trigger is being recorded: every key belongs to the recorder
      if (document.querySelector('[data-key-capture]')) return;
      if (e.code === 'Space' && !e.repeat && !e.shiftKey) {
        setSpace(true);
        e.preventDefault();
      }
      if (e.key === 'Alt') setAlt(true);
      // Prototype mode: Delete removes the selected connections (not the layers); Escape closes the Interaction card
      if (protoMode.get() && linkSelRef.current.length && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const links = linkSelRef.current;
        st.edit((d) => {
          for (const host of new Set(links.map((l) => l.host))) {
            const n = d.get(host);
            if (!n) continue;
            const rs = reactionsOf(n).filter((r) => !links.some((l) => l.host === host && l.rid === r.id));
            setProps(d, host, { reactions: rs.length ? rs : undefined });
          }
        });
        setLinkSel([]);
        protoUI.focus(null);
        return;
      }
      // (a colour picker opened from the card closes first: Escape is its)
      if (protoMode.get() && e.key === 'Escape' && protoUI.get().focus && !document.querySelector('[data-paint-popover]')) {
        e.stopImmediatePropagation();
        setLinkSel([]);
        protoUI.focus(null);
        return;
      }
      if (penRef.current && (e.key === 'Enter' || e.key === 'Escape')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        finishPen(false);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpace(false);
      if (e.key === 'Alt') setAlt(false);
    };
    const blur = () => {
      setSpace(false);
      setAlt(false);
    };
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // leaving the pen tool finishes the path
  useEffect(() => {
    if (tool !== 'PEN' && penRef.current) finishPen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool]);

  /* ---------- wheel: scroll pans, pinch / ⌘-scroll zooms ---------- */
  useEffect(() => {
    const el = ref.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const c = st.camRef.current;
      if (e.ctrlKey || e.metaKey) {
        const k = Math.exp(-e.deltaY * (e.ctrlKey && !e.metaKey ? 0.01 : 0.0025));
        zoomAt(ctx, c.zoom * k, e.clientX - r.left, e.clientY - r.top);
      } else {
        const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
        const dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY;
        st.setCamera({ ...c, x: c.x - dx, y: c.y - dy });
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [ctx, st]);

  /* ---------- hit helpers ---------- */
  const targetAt = useCallback(
    (px: number, py: number, deep: boolean) => {
      const d = st.docRef.current;
      const chain = hitTest(d, st.pageRef.current, px, py, 3 / st.camRef.current.zoom);
      return { chain, target: resolveTarget(d, chain, st.selRef.current, deep) };
    },
    [st],
  );

  /* ---------- snapping ---------- */
  function snapCandidates(d: BoardDoc, parent: string, exclude: Set<string>): Box[] {
    const sibs = (d.nodes[parent]?.children ?? d.pages.find((p) => p.id === parent)?.children ?? []).filter((i) => !exclude.has(i) && d.nodes[i]?.visible);
    const out = sibs.map((i) => absBox(d, i));
    if (d.nodes[parent]) out.push({ ...absPos(d, parent), w: d.nodes[parent].w, h: d.nodes[parent].h });
    // ruler guides pull things onto them as well
    for (const g of d.pages.find((p) => p.id === st.pageRef.current)?.guides ?? []) out.push(g.axis === 'x' ? { x: g.v, y: -1e5, w: 0, h: 2e5 } : { x: -1e5, y: g.v, w: 2e5, h: 0 });
    return out;
  }
  function snap(box: Box, cands: Box[], thr: number, axes: { x: boolean; y: boolean } = { x: true, y: true }) {
    let bestX: { d: number; v: number } | null = null;
    let bestY: { d: number; v: number } | null = null;
    const xs = [box.x, box.x + box.w / 2, box.x + box.w];
    const ys = [box.y, box.y + box.h / 2, box.y + box.h];
    for (const c of cands) {
      const cx = [c.x, c.x + c.w / 2, c.x + c.w];
      const cy = [c.y, c.y + c.h / 2, c.y + c.h];
      if (axes.x) for (const a of xs) for (const b of cx) if (Math.abs(b - a) <= thr && (!bestX || Math.abs(b - a) < Math.abs(bestX.d))) bestX = { d: b - a, v: b };
      if (axes.y) for (const a of ys) for (const b of cy) if (Math.abs(b - a) <= thr && (!bestY || Math.abs(b - a) < Math.abs(bestY.d))) bestY = { d: b - a, v: b };
    }
    const dx = bestX?.d ?? 0;
    const dy = bestY?.d ?? 0;
    const moved = { x: box.x + dx, y: box.y + dy, w: box.w, h: box.h };
    // guide lines through every candidate that lines up after snapping
    const lines: [number, number, number, number][] = [];
    const near = (a: number, b: number) => Math.abs(a - b) < 0.5;
    if (bestX)
      for (const c of cands) {
        if ([c.x, c.x + c.w / 2, c.x + c.w].some((v) => near(v, bestX!.v)))
          lines.push([bestX.v, Math.min(c.y, moved.y), bestX.v, Math.max(c.y + c.h, moved.y + moved.h)]);
      }
    if (bestY)
      for (const c of cands) {
        if ([c.y, c.y + c.h / 2, c.y + c.h].some((v) => near(v, bestY!.v)))
          lines.push([Math.min(c.x, moved.x), bestY.v, Math.max(c.x + c.w, moved.x + moved.w), bestY.v]);
      }
    return { dx, dy, lines, sx: !!bestX, sy: !!bestY };
  }

  /* ---------- pointer down ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    // a press on the canvas itself (not on a connection, node or card — those stop propagation) drops the picked connections
    if (linkSelRef.current.length) setLinkSel([]);
    // overlays take their own presses; a pan press over the paint handles still pans (Figma: space / middle drag)
    if ((e.target as HTMLElement).closest('[data-overlay-ui]') && !((e.button === 1 || space) && (e.target as HTMLElement).closest('[data-paint-handles]'))) return;
    // a click on the canvas leaves vector edit mode, as in Figma
    if (vedit) {
      setVedit(null);
      return;
    }
    // clicking the canvas ends text editing and takes focus back from any panel control
    const focused = document.activeElement as HTMLElement | null;
    if (focused && focused !== document.body && !(e.target as HTMLElement).closest('[data-overlay-ui]')) focused.blur?.();
    ref.current!.setPointerCapture(e.pointerId);
    const p = toPage(e.clientX, e.clientY);
    const d = st.docRef.current;
    if (e.button === 1 || space || tool === 'HAND') {
      drag.current = { kind: 'pan', sx: e.clientX, sy: e.clientY, cam: st.camRef.current };
      setPanning(true);
      return;
    }
    if (e.button === 2) return;

    if (tool === 'COMMENT') {
      e.preventDefault(); // keep focus for the comment box that opens here
      setDraftComment({ x: p.x, y: p.y });
      setOpenComment(null);
      return;
    }
    if (tool === 'PEN') {
      const cur = penRef.current;
      if (cur && cur.pts.length > 1) {
        const f = cur.pts[0];
        if (Math.hypot((f.x - p.x) * cam.zoom, (f.y - p.y) * cam.zoom) < 8) {
          finishPen(true);
          return;
        }
      }
      const parent = cur?.parent ?? containerAt(d, st.pageRef.current, p.x, p.y, new Set());
      setPen({ pts: [...(cur?.pts ?? []), { x: p.x, y: p.y, hx: 0, hy: 0 }], parent, cursor: null });
      drag.current = null;
      penDrag.current = true;
      return;
    }
    if (tool === 'PENCIL') {
      const parent = containerAt(d, st.pageRef.current, p.x, p.y, new Set());
      drag.current = { kind: 'pencil', pts: [[p.x, p.y]], parent };
      setPencil([[p.x, p.y]]);
      return;
    }
    if (CREATE_TYPE[tool]) {
      const parent = containerAt(d, st.pageRef.current, p.x, p.y, new Set(), tool === 'SECTION');
      drag.current = { kind: 'create', tool, px: p.x, py: p.y, parent: insideInstance(d, parent) ? st.pageRef.current : parent, id: null };
      return;
    }

    // MOVE / SCALE
    const { chain, target } = targetAt(p.x, p.y, e.metaKey || e.ctrlKey);
    const sel = st.selRef.current;
    const selBox = sel.length > 1 ? unionBox(sel.map((i) => absBox(d, i))) : null;
    const inSelBox = selBox && p.x >= selBox.x && p.x <= selBox.x + selBox.w && p.y >= selBox.y && p.y <= selBox.y + selBox.h;
    let t = target;
    // an unselected top-level frame's background starts a marquee, like Figma (a component set's padding selects the set)
    if (t && chain[chain.length - 1] === t && isFrameish(d.nodes[t]) && d.nodes[t].type !== 'COMPONENT_SET' && isTopish(d, d.nodes[t]) && d.nodes[t].children.length && !sel.includes(t) && !e.shiftKey) {
      if (inSelBox) t = sel[0];
      else {
        st.setSelection([]);
        drag.current = { kind: 'marquee', px: p.x, py: p.y, parent: t, additive: [] };
        return;
      }
    }
    if (d.nodes[t ?? '']?.type === 'SECTION' && chain[chain.length - 1] === t && !sel.includes(t!) && !e.shiftKey) {
      st.setSelection([]);
      drag.current = { kind: 'marquee', px: p.x, py: p.y, parent: t!, additive: [] };
      return;
    }
    if (!t) {
      if (inSelBox && !e.shiftKey) {
        drag.current = { kind: 'move', sx: e.clientX, sy: e.clientY, px: p.x, py: p.y, ids: topmost(d, sel), started: false, alt: e.altKey };
        return;
      }
      if (!e.shiftKey) st.setSelection([]);
      drag.current = { kind: 'marquee', px: p.x, py: p.y, parent: st.pageRef.current, additive: e.shiftKey ? sel : [] };
      return;
    }
    let next = sel;
    if (e.shiftKey) {
      next = sel.includes(t) ? sel.filter((s) => s !== t) : [...sel.filter((s) => !ancestors(d, t!).includes(s) && !ancestors(d, s).includes(t!)), t];
      st.setSelection(next);
      if (!next.includes(t)) return;
    } else if (!sel.includes(t)) {
      // clicking a layer that isn't selected selects it, even inside the current selection's box (Figma: a selected frame is open, its children are clickable)
      next = [t];
      st.setSelection(next);
    }
    const movable = topmost(d, next).filter((i) => !d.nodes[i].locked);
    drag.current = { kind: 'move', sx: e.clientX, sy: e.clientY, px: p.x, py: p.y, ids: movable, started: false, alt: e.altKey };
  };

  const penDrag = useRef(false);

  /* ---------- pointer move ---------- */
  const raf = useRef(0);
  const onPointerMove = (e: React.PointerEvent) => {
    const p = toPage(e.clientX, e.clientY);
    lastPointer.current = { x: p.x, y: p.y };
    if (alt) setPointerTick((t) => t + 1);
    const dr = drag.current;
    const d0 = st.docRef.current;
    if (tool === 'PEN' && pen) {
      if (penDrag.current && e.buttons === 1) {
        // dragging after a click pulls out the curve handle
        const pts = [...pen.pts];
        const last = { ...pts[pts.length - 1] };
        last.hx = p.x - last.x;
        last.hy = p.y - last.y;
        pts[pts.length - 1] = last;
        setPen({ ...pen, pts, cursor: null });
      } else setPen({ ...pen, cursor: [p.x, p.y] });
      return;
    }
    if (!dr) {
      if (proto) {
        const host = st.selRef.current.length === 1 ? st.selRef.current[0] : hover;
        if (host && d0.nodes[host]) {
          const side = nearestSide(absBox(d0, host), p);
          if (side !== nodeSide) setNodeSide(side);
        }
      }
      // hover outline
      if (tool === 'MOVE' || tool === 'SCALE') {
        cancelAnimationFrame(raf.current);
        const deep = e.metaKey || e.ctrlKey;
        raf.current = requestAnimationFrame(() => {
          const { target } = targetAt(p.x, p.y, deep);
          setHover(target);
        });
      }
      return;
    }
    if (dr.kind === 'pan') {
      st.setCamera({ ...dr.cam, x: dr.cam.x + e.clientX - dr.sx, y: dr.cam.y + e.clientY - dr.sy });
      return;
    }
    if (dr.kind === 'noodle') {
      // the destination is a top-level frame other than the one the layer lives in
      const screens = screensOf(d0, st.pageRef.current);
      const own = screenOf(d0, dr.from, screens);
      const target = screenAt(d0, screens.filter((s) => s !== own), p);
      setNoodle({ from: dr.from, x: p.x, y: p.y, target, side: dr.side, edits: dr.edits });
      return;
    }
    if (dr.kind === 'fxpoint') {
      const n = d0.nodes[dr.id];
      if (!n) return;
      const b = absBox(d0, dr.id);
      const pt = { x: Math.round(Math.max(0, Math.min(1, (p.x - b.x) / b.w)) * 100) / 100, y: Math.round(Math.max(0, Math.min(1, (p.y - b.y) / b.h)) * 100) / 100 };
      st.live((d) => {
        const m = d.mut(dr.id);
        m.effects = m.effects.map((fx) => (fx.id === dr.effect ? { ...fx, [dr.which === 'start' ? 'startOffset' : 'endOffset']: pt } : fx));
      });
      return;
    }
    if (dr.kind === 'flow') {
      if (!dr.started && Math.hypot(e.clientX - dr.sx, e.clientY - dr.sy) < 4) return;
      dr.started = true;
      const screens = screensOf(d0, st.pageRef.current);
      const target = screenAt(d0, screens.filter((s) => s !== dr.from && !d0.nodes[s].flow), p);
      setFlowDrag({ from: dr.from, x: p.x, y: p.y, target });
      return;
    }
    if (dr.kind === 'pencil') {
      dr.pts.push([p.x, p.y]);
      setPencil([...dr.pts]);
      return;
    }
    if (dr.kind === 'marquee') {
      const box = { x: Math.min(dr.px, p.x), y: Math.min(dr.py, p.y), w: Math.abs(p.x - dr.px), h: Math.abs(p.y - dr.py) };
      setMarquee(box);
      const hits = nodesInRect(d0, dr.parent, box);
      st.setSelection([...dr.additive, ...hits.filter((h) => !dr.additive.includes(h))]);
      return;
    }
    if (dr.kind === 'create') {
      let x1 = dr.px;
      let y1 = dr.py;
      let x2 = p.x;
      let y2 = p.y;
      const line = dr.tool === 'LINE' || dr.tool === 'ARROW';
      if (Math.hypot((x2 - x1) * cam.zoom, (y2 - y1) * cam.zoom) < 3 && !dr.id) return;
      if (e.shiftKey) {
        if (line) {
          const a = Math.round(Math.atan2(y2 - y1, x2 - x1) / (Math.PI / 4)) * (Math.PI / 4);
          const len = Math.hypot(x2 - x1, y2 - y1);
          x2 = x1 + Math.cos(a) * len;
          y2 = y1 + Math.sin(a) * len;
        } else {
          const s = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
          x2 = x1 + Math.sign(x2 - x1 || 1) * s;
          y2 = y1 + Math.sign(y2 - y1 || 1) * s;
        }
      }
      if (e.altKey && !line) {
        x1 = dr.px - (x2 - dr.px);
        y1 = dr.py - (y2 - dr.py);
      }
      {
        // drawn shapes land on the spacing grid (⌘ while drawing ignores it)
        const { base, snap: gridSnap } = gridOf(d0);
        if (gridSnap && !(e.metaKey || e.ctrlKey)) {
          const pa = d0.nodes[dr.parent] ? absPos(d0, dr.parent) : { x: 0, y: 0 };
          const g = (v: number, o: number) => roundTo(v - o, base) + o;
          x1 = g(x1, pa.x);
          y1 = g(y1, pa.y);
          x2 = g(x2, pa.x);
          y2 = g(y2, pa.y);
        }
      }
      if (!dr.id) {
        st.begin();
        dr.id = 'pending';
      }
      const parentAbs = d0.nodes[dr.parent] ? absPos(st.docRef.current, dr.parent) : { x: 0, y: 0 };
      dr.build = (d: Draft, newId: string) => {
        const type = CREATE_TYPE[dr.tool]!;
        let n: BNode;
        if (line) {
          const len = Math.hypot(x2 - x1, y2 - y1);
          const rot = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
          n = makeNode(type, dr.parent, { x: (x1 + x2) / 2 - len / 2 - parentAbs.x, y: (y1 + y2) / 2 - parentAbs.y, w: len, h: 0 }, { rotation: rot });
          n.x = (x1 + x2) / 2 - len / 2 - parentAbs.x;
          n.y = (y1 + y2) / 2 - parentAbs.y;
        } else {
          const box = { x: Math.min(x1, x2) - parentAbs.x, y: Math.min(y1, y2) - parentAbs.y, w: Math.max(1, Math.abs(x2 - x1)), h: Math.max(1, Math.abs(y2 - y1)) };
          n = makeNode(type, dr.parent, box);
          if (type === 'TEXT') Object.assign(n, { sizeH: 'FIXED', sizeV: 'HUG', w: box.w });
          if (type === 'FRAME' && dr.parent !== st.pageRef.current) n.name = 'Frame';
        }
        n.id = newId;
        n.name = autoName(d.doc, n);
        systemDefaults(d.doc, n);
        d.add(n);
      };
      st.live((d) => dr.build!(d, 'creating'));
      return;
    }
    if (dr.kind === 'move') {
      if (!dr.started) {
        if (Math.hypot(e.clientX - dr.sx, e.clientY - dr.sy) < 3) return;
        dr.started = true;
        if (dr.alt) {
          const { copies, from } = st.edit((d) => dupForDrag(d, dr.ids));
          dr.ids = copies;
          dr.altFrom = from;
          st.setSelection(copies);
        }
        remember();
        st.begin();
        setHover(null);
        setMoving(true);
      }
      if (e.altKey && !dr.alt) {
        // ⌥ pressed after the drag began: leave the original where it was and carry a copy, like Figma
        st.end(false);
        const { copies, from } = st.edit((d) => dupForDrag(d, dr.ids));
        dr.ids = copies;
        dr.altFrom = from;
        dr.alt = true;
        st.setSelection(copies);
        st.begin();
      }
      moveStep(dr, p, e.shiftKey, e.metaKey || e.ctrlKey);
      return;
    }
    if (dr.kind === 'resize') {
      resizeStep(dr, p, e.shiftKey, e.altKey);
      return;
    }
    if (dr.kind === 'line-end') {
      const base = st.docRef.current;
      void base;
      st.live((d) => {
        const n = d.get(dr.id)!;
        const ends = lineEnds(d.doc, dr.id);
        const fixed = ends[dr.end === 0 ? 1 : 0];
        let mx = p.x;
        let my = p.y;
        if (e.shiftKey) {
          const a = Math.round(Math.atan2(my - fixed[1], mx - fixed[0]) / (Math.PI / 4)) * (Math.PI / 4);
          const len = Math.hypot(mx - fixed[0], my - fixed[1]);
          mx = fixed[0] + Math.cos(a) * len;
          my = fixed[1] + Math.sin(a) * len;
        }
        const [a, b] = dr.end === 0 ? [[mx, my], fixed] : [fixed, [mx, my]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const pa = d.get(n.parent) ? absPos(d.doc, n.parent) : { x: 0, y: 0 };
        setProps(d, dr.id, { w: len, rotation: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, x: (a[0] + b[0]) / 2 - len / 2 - pa.x, y: (a[1] + b[1]) / 2 - pa.y });
      });
      return;
    }
    if (dr.kind === 'rotate') {
      let delta = ((Math.atan2(p.y - dr.cy, p.x - dr.cx) - dr.a0) * 180) / Math.PI;
      st.live((d) => {
        for (const id of dr.ids) {
          const n = d.get(id)!;
          let r = n.rotation + delta;
          if (e.shiftKey) {
            const snapped = Math.round(r / 15) * 15;
            delta += snapped - r;
            r = snapped;
          }
          r = ((((r + 180) % 360) + 360) % 360) - 180;
          const patch: Partial<BNode> = { rotation: Math.round(r * 100) / 100 };
          if (dr.ids.length > 1) {
            // orbit the shared center
            const b = absBox(d.doc, id);
            const cx = b.x + b.w / 2;
            const cy = b.y + b.h / 2;
            const a = (delta * Math.PI) / 180;
            const ncx = dr.cx + (cx - dr.cx) * Math.cos(a) - (cy - dr.cy) * Math.sin(a);
            const ncy = dr.cy + (cx - dr.cx) * Math.sin(a) + (cy - dr.cy) * Math.cos(a);
            patch.x = n.x + ncx - cx;
            patch.y = n.y + ncy - cy;
          }
          setProps(d, id, patch);
        }
      });
    }
  };

  function moveStep(dr: Extract<Drag, { kind: 'move' }>, p: { x: number; y: number }, shift: boolean, noSnap: boolean) {
    let dx = p.x - dr.px;
    let dy = p.y - dr.py;
    if (shift) {
      if (Math.abs(dx) > Math.abs(dy)) dy = 0;
      else dx = 0;
    }
    const base = st.docRef.current;
    void base;
    const exclude = new Set(dr.ids);
    let lines: [number, number, number, number][] = [];
    let ins: [number, number, number, number] | null = null;
    let drop: string | null = null;
    let marks: GapMark[] = [];
    st.live((d) => {
      const first = d.get(dr.ids[0]);
      if (!first) return;
      const over = dropContainerAt(d.doc, st.pageRef.current, p.x, p.y, dr.ids, dr.altFrom);
      const parent = first.parent;
      const parentNode = d.get(parent);
      const alParent = parentNode && isFrameish(parentNode) && parentNode.layout !== 'NONE' && !first.absolute;
      // reorder inside the same auto-layout frame
      if (alParent && (over === parent || isOverSelf(d.doc, over, dr.ids))) {
        ins = insertionLine(d.doc, parent, p, exclude).line;
        drop = parent;
        return;
      }
      const moving = dr.ids.filter((i) => d.get(i));
      const startBox = unionBox(moving.map((i) => absBox(d.doc, i)));
      let box = { ...startBox, x: startBox.x + dx, y: startBox.y + dy };
      let sdx = 0;
      let sdy = 0;
      const ctxParent = over === parent || !d.get(over) ? parent : over;
      const sibs = (d.get(ctxParent)?.children ?? d.page(ctxParent)?.children ?? []).filter((i) => !exclude.has(i) && d.get(i)?.visible).map((i) => absBox(d.doc, i));
      const cont = d.get(ctxParent) ? { ...absPos(d.doc, ctxParent), w: d.get(ctxParent)!.w, h: d.get(ctxParent)!.h } : null;
      const { base, snap: gridSnap } = gridOf(d.doc);
      if (!noSnap) {
        const thr = 5 / st.camRef.current.zoom;
        const cands = snapCandidates(d.doc, ctxParent, exclude);
        const allowX = !shift || dx !== 0;
        const allowY = !shift || dy !== 0;
        const s = snap(box, cands, thr, { x: allowX, y: allowY });
        sdx = s.dx;
        sdy = s.dy;
        lines = s.lines;
        box = { ...box, x: box.x + sdx, y: box.y + sdy };
        // 1. edges line up  2. a spacing you already use  3. the grid
        const used = spacingMemo.current;
        const ng = neighbourGaps(box, sibs, cont);
        const pick = (a?: number, b?: number) => {
          const ca = spacingSnap(a, used, base, thr);
          const cb = spacingSnap(b, used, base, thr);
          if (ca && (!cb || Math.abs(ca.d) <= Math.abs(cb.d))) return ca.d;
          return cb ? -cb.d : null;
        };
        let snappedX = s.sx;
        let snappedY = s.sy;
        if (allowX && !snappedX) {
          const k = pick(ng.left, ng.right);
          if (k !== null) {
            sdx += k;
            box.x += k;
            snappedX = true;
          }
        }
        if (allowY && !snappedY) {
          const k = pick(ng.top, ng.bottom);
          if (k !== null) {
            sdy += k;
            box.y += k;
            snappedY = true;
          }
        }
        if (gridSnap) {
          const rel = cont ?? { x: 0, y: 0 };
          if (allowX && !snappedX) {
            const k = roundTo(box.x - rel.x, base) - (box.x - rel.x);
            sdx += k;
            box.x += k;
          }
          if (allowY && !snappedY) {
            const k = roundTo(box.y - rel.y, base) - (box.y - rel.y);
            sdy += k;
            box.y += k;
          }
        }
      }
      // live distances to the neighbours: green when on the grid or already used in this file
      const usedCount = spacingCount.current;
      marks = neighbourGaps(box, sibs, cont).marks.map((m) => ({ ...m, good: onGrid(m.v, base) || (usedCount.get(Math.round(m.v * 100) / 100) ?? 0) > 1, used: usedCount.get(Math.round(m.v * 100) / 100) ?? 0 }));
      for (const id of moving) {
        const n = d.get(id)!;
        const patch: Partial<BNode> = { x: Math.round(n.x + dx + sdx), y: Math.round(n.y + dy + sdy) };
        if (inAutoLayout(d.doc, n)) {
          // pulled out of auto layout: follow the cursor until dropped
          const b = absBox(d.doc, id);
          const pa = absPos(d.doc, n.parent);
          Object.assign(patch, { absolute: true, x: Math.round(b.x - pa.x + dx + sdx), y: Math.round(b.y - pa.y + dy + sdy) });
        }
        setProps(d, id, patch);
      }
      const overNode = d.get(over);
      if (overNode && isFrameish(overNode) && overNode.layout !== 'NONE' && over !== parent) {
        ins = insertionLine(d.doc, over, p, exclude).line;
      }
      drop = over;
    });
    setGuides({ lines });
    setGapMarks(marks);
    setInsertLine(ins);
    setDropTarget(drop && drop !== st.docRef.current.nodes[dr.ids[0]]?.parent ? drop : null);
  }

  function isOverSelf(doc: BoardDoc, over: string, ids: string[]) {
    return ids.includes(over) || ids.some((i) => ancestors(doc, over).includes(i));
  }

  function insertionLine(doc: BoardDoc, parent: string, p: { x: number; y: number }, exclude: Set<string>) {
    const f = doc.nodes[parent];
    const hz = f.layout === 'H';
    const pa = absPos(doc, parent);
    const kids = f.children.filter((c) => !exclude.has(c) && doc.nodes[c].visible && !doc.nodes[c].absolute);
    let index = kids.length;
    const grid = f.layout === 'GRID' || (f.layout === 'H' && f.wrap);
    for (let i = 0; i < kids.length; i++) {
      const b = absBox(doc, kids[i]);
      // grids and wrapped rows read left-to-right, then top-to-bottom
      const before = grid ? p.y < b.y || (p.y <= b.y + b.h && p.x < b.x + b.w / 2) : (hz ? p.x : p.y) < (hz ? b.x + b.w / 2 : b.y + b.h / 2);
      if (before) {
        index = i;
        break;
      }
    }
    if (grid && kids.length) {
      const b = absBox(doc, kids[Math.min(index, kids.length - 1)]);
      const x = index < kids.length ? b.x - f.gap / 2 : b.x + b.w + f.gap / 2;
      return { line: [x, b.y, x, b.y + b.h] as [number, number, number, number], anchor: kids[index] };
    }
    let pos: number;
    if (!kids.length) pos = hz ? pa.x + f.pad[3] : pa.y + f.pad[0];
    else if (index < kids.length) {
      const b = absBox(doc, kids[index]);
      pos = (hz ? b.x : b.y) - f.gap / 2;
    } else {
      const b = absBox(doc, kids[kids.length - 1]);
      pos = (hz ? b.x + b.w : b.y + b.h) + f.gap / 2;
    }
    const line: [number, number, number, number] = hz ? [pos, pa.y + f.pad[0], pos, pa.y + f.h - f.pad[2]] : [pa.x + f.pad[3], pos, pa.x + f.w - f.pad[1], pos];
    // index among all children (including excluded) for the splice
    const anchor = kids[index];
    return { line, anchor };
  }

  function resizeStep(dr: Extract<Drag, { kind: 'resize' }>, p: { x: number; y: number }, shift: boolean, altKey: boolean) {
    let lines: [number, number, number, number][] = [];
    const hint: string[] = [];
    const scaleTool = st.tool === 'SCALE';
    st.live((d) => {
      const ids = dr.ids.filter((i) => d.get(i));
      if (!ids.length) return;
      const single = ids.length === 1 ? d.get(ids[0])! : null;
      const rot = single?.rotation ?? 0;
      // the box being resized, in its own unrotated frame
      const start: Box = single ? { ...absPos(d.doc, single.id), w: single.w, h: single.h } : unionBox(ids.map((i) => absBox(d.doc, i)));
      const local = single ? toLocal(d.doc, single.id, p.x, p.y) : { x: p.x - start.x, y: p.y - start.y };
      const h = dr.handle;
      let x1 = 0;
      let y1 = 0;
      let x2 = start.w;
      let y2 = start.h;
      if (h.includes('w')) x1 = local.x;
      if (h.includes('e')) x2 = local.x;
      if (h.includes('n')) y1 = local.y;
      if (h.includes('s')) y2 = local.y;
      if (altKey) {
        if (h.includes('w')) x2 = start.w - x1;
        if (h.includes('e')) x1 = start.w - x2;
        if (h.includes('n')) y2 = start.h - y1;
        if (h.includes('s')) y1 = start.h - y2;
      }
      // snap edges (unrotated only)
      if (!rot) {
        const parent = single ? single.parent : d.get(ids[0])!.parent;
        const cands = snapCandidates(d.doc, parent, new Set(ids));
        const thr = 5 / st.camRef.current.zoom;
        const snapEdge = (v: number, axis: 'x' | 'y') => {
          const abs = (axis === 'x' ? start.x : start.y) + v;
          let best: number | null = null;
          for (const c of cands) for (const e of axis === 'x' ? [c.x, c.x + c.w / 2, c.x + c.w] : [c.y, c.y + c.h / 2, c.y + c.h]) if (Math.abs(e - abs) <= thr && (best === null || Math.abs(e - abs) < Math.abs(best - abs))) best = e;
          if (best !== null) {
            const ref = cands.find((c) => (axis === 'x' ? [c.x, c.x + c.w / 2, c.x + c.w] : [c.y, c.y + c.h / 2, c.y + c.h]).some((e) => Math.abs(e - best!) < 0.01))!;
            lines.push(axis === 'x' ? [best, Math.min(ref.y, start.y), best, Math.max(ref.y + ref.h, start.y + start.h)] : [Math.min(ref.x, start.x), best, Math.max(ref.x + ref.w, start.x + start.w), best]);
            return best - (axis === 'x' ? start.x : start.y);
          }
          return v;
        };
        if (!shift) {
          const before = [x1, x2, y1, y2];
          if (h.includes('w')) x1 = snapEdge(x1, 'x');
          if (h.includes('e')) x2 = snapEdge(x2, 'x');
          if (h.includes('n')) y1 = snapEdge(y1, 'y');
          if (h.includes('s')) y2 = snapEdge(y2, 'y');
          // no edge to line up with: match a size already used in the file, else land on the grid
          const { base, snap: gridSnap } = gridOf(d.doc);
          const sizeSnap = (len: number, axis: 'w' | 'h') => {
            const own = single ? Math.round(single[axis] * 100) / 100 : -1;
            let best: SizeStat | null = null;
            for (const st2 of sizeMemo.current) if (st2.axis === axis && (st2.v !== own || st2.count > 1) && Math.abs(st2.v - len) <= thr && (!best || Math.abs(st2.v - len) < Math.abs(best.v - len))) best = st2;
            if (best) {
              hint.push(`${axis.toUpperCase()} ${best.v} = ${best.names[0]}${best.count > 1 ? ` +${best.count - 1}` : ''}`);
              return best.v;
            }
            return gridSnap ? Math.max(base, roundTo(len, base)) : len;
          };
          if ((h.includes('w') || h.includes('e')) && before[0] === x1 && before[1] === x2) {
            const len = sizeSnap(Math.abs(x2 - x1), 'w');
            if (h.includes('e')) x2 = x1 + len * Math.sign(x2 - x1 || 1);
            else x1 = x2 - len * Math.sign(x2 - x1 || 1);
          }
          if ((h.includes('n') || h.includes('s')) && before[2] === y1 && before[3] === y2) {
            const len = sizeSnap(Math.abs(y2 - y1), 'h');
            if (h.includes('s')) y2 = y1 + len * Math.sign(y2 - y1 || 1);
            else y1 = y2 - len * Math.sign(y2 - y1 || 1);
          }
        }
      }
      let nx1 = Math.min(x1, x2);
      let nx2 = Math.max(x1, x2);
      let ny1 = Math.min(y1, y2);
      let ny2 = Math.max(y1, y2);
      let w = Math.max(1, nx2 - nx1);
      let hh = Math.max(1, ny2 - ny1);
      if (shift || scaleTool || single?.lockRatio) {
        const ratio = start.w / Math.max(start.h, 0.01);
        const corner = h.length === 2;
        if (corner || h === 'e' || h === 'w') hh = w / ratio;
        else w = hh * ratio;
        if (h.includes('n')) ny1 = ny2 - hh;
        else if (h === 'e' || h === 'w') ny1 = start.h / 2 - hh / 2;
        else ny1 = altKey ? start.h / 2 - hh / 2 : ny1;
        if (h.includes('w')) nx1 = nx2 - w;
        else if (h === 'n' || h === 's') nx1 = start.w / 2 - w / 2;
        if (altKey) {
          nx1 = start.w / 2 - w / 2;
          ny1 = start.h / 2 - hh / 2;
        }
        nx2 = nx1 + w;
        ny2 = ny1 + hh;
      }
      if (single) {
        const a = (rot * Math.PI) / 180;
        // new center, rotated back into page space
        const lcx = (nx1 + nx2) / 2 - start.w / 2;
        const lcy = (ny1 + ny2) / 2 - start.h / 2;
        const ocx = start.x + start.w / 2;
        const ocy = start.y + start.h / 2;
        const ncx = ocx + lcx * Math.cos(a) - lcy * Math.sin(a);
        const ncy = ocy + lcx * Math.sin(a) + lcy * Math.cos(a);
        const pa = d.get(single.parent) ? absPos(d.doc, single.parent) : { x: 0, y: 0 };
        const patch: Partial<BNode> = { x: Math.round(ncx - w / 2 - pa.x), y: Math.round(ncy - hh / 2 - pa.y), w: Math.round(w), h: Math.round(hh) };
        if (scaleTool) {
          scaleSubtree(d, single.id, w / start.w);
          setProps(d, single.id, patch);
          return;
        }
        const widthChanged = h.includes('e') || h.includes('w') || shift;
        const heightChanged = h.includes('n') || h.includes('s') || shift;
        if (single.type === 'TEXT') {
          if (widthChanged) patch.sizeH = 'FIXED';
          if (heightChanged) patch.sizeV = 'FIXED';
          else if (single.sizeV === 'HUG' || single.sizeH === 'HUG') patch.sizeV = 'HUG';
        } else {
          if (widthChanged && single.sizeH !== 'FIXED') patch.sizeH = 'FIXED';
          if (heightChanged && single.sizeV !== 'FIXED') patch.sizeV = 'FIXED';
        }
        if (single.type === 'GROUP') resizeChildrenProportionally(d, single.id, w / single.w, hh / single.h);
        setProps(d, single.id, patch);
        applyConstraints(d, single.id, single.w, single.h); // a frame without auto layout: children follow their constraints (Figma)
        // a variant resized past its set's edge grows the set (Figma); the set itself resizes freely
        if (d.get(single.parent)?.type === 'COMPONENT_SET') fitSet(d, single.parent);
        return;
      }
      // several: scale every box inside the selection bounds
      const sxk = w / start.w;
      const syk = hh / start.h;
      for (const id of ids) {
        const n = d.get(id)!;
        const b = absBox(d.doc, id);
        const pa = d.get(n.parent) ? absPos(d.doc, n.parent) : { x: 0, y: 0 };
        const nx = start.x + nx1 + (b.x - start.x) * sxk;
        const ny = start.y + ny1 + (b.y - start.y) * syk;
        if (scaleTool) {
          scaleSubtree(d, id, sxk);
          setProps(d, id, { x: Math.round(nx - pa.x), y: Math.round(ny - pa.y) });
          continue;
        }
        const patch: Partial<BNode> = { x: Math.round(nx - pa.x), y: Math.round(ny - pa.y), w: Math.max(1, Math.round(n.w * sxk)) };
        if (n.type !== 'TEXT') patch.h = Math.max(1, Math.round(n.h * syk));
        else if (n.sizeH === 'HUG') patch.sizeH = 'FIXED';
        if (n.type === 'GROUP') resizeChildrenProportionally(d, id, sxk, syk);
        setProps(d, id, patch);
      }
    });
    setGuides({ lines });
    setSizeHint(hint.length ? hint.join(' · ') : null);
  }

  /* ---------- pointer up ---------- */
  const onPointerUp = (e: React.PointerEvent) => {
    const dr = drag.current;
    drag.current = null;
    setPanning(false);
    setGuides({ lines: [] });
    setMarquee(null);
    setInsertLine(null);
    setDropTarget(null);
    setMoving(false);
    setGapMarks([]);
    setSizeHint(null);
    if (tool === 'PEN') {
      penDrag.current = false;
      return;
    }
    if (!dr) return;
    const p = toPage(e.clientX, e.clientY);
    if (dr.kind === 'noodle') {
      const target = noodle?.target ?? null;
      setNoodle(null);
      if (dr.edits) {
        // existing connections dragged to another frame go there together; dropped on empty canvas they are removed (Figma)
        const edits = dr.edits;
        st.edit((d) => {
          for (const host of new Set(edits.map((l) => l.host))) {
            const n = d.get(host);
            if (!n) continue;
            let rs = reactionsOf(n);
            for (const l of edits.filter((x) => x.host === host)) rs = target ? rs.map((r) => (r.id !== l.rid ? r : retarget(r, l.path, target))) : rs.filter((r) => r.id !== l.rid);
            setProps(d, host, { reactions: rs.length ? rs : undefined });
          }
        });
        if (target) {
          st.setSelection([...new Set(edits.map((l) => l.host))]);
          setLinkSel(edits);
          protoUI.focus(edits[0].rid);
        } else {
          setLinkSel([]);
          protoUI.focus(null);
        }
      } else if (target) {
        let focus: string | null = null;
        st.edit((d) => {
          // Figma: the first connection on a page makes its frame the flow's starting point
          const screens = screensOf(d.doc, st.pageRef.current);
          if (!screens.some((s) => d.get(s)?.flow)) {
            const own = screenOf(d.doc, dr.from, screens);
            if (own) setProps(d, own, { flow: 'Flow 1' });
          }
          for (const id of dr.ids) {
            const n = d.get(id);
            if (!n) continue;
            const r = newReaction('ON_CLICK');
            const a = r.actions[0];
            if (a.type === 'NODE') a.destination = target;
            setProps(d, id, { reactions: [...reactionsOf(n), r], link: undefined, linkMode: undefined });
            focus ??= r.id;
          }
        });
        st.setSelection(dr.ids);
        protoUI.focus(focus);
      }
      return;
    }
    if (dr.kind === 'marquee' && proto && marquee && marquee.w > 2 && marquee.h > 2) {
      const d0 = st.docRef.current;
      const inside = (pt: [number, number]) => pt[0] >= marquee.x && pt[0] <= marquee.x + marquee.w && pt[1] >= marquee.y && pt[1] <= marquee.y + marquee.h;
      const links = allLinks(d0, st.pageRef.current).filter((l) => {
        const a = absBox(d0, l.host);
        const b = absBox(d0, l.dst);
        const [s1, s2] = facing(a, b);
        return inside(edgePt(a, s1)) || inside(edgePt(b, s2)) || inside([(edgePt(a, s1)[0] + edgePt(b, s2)[0]) / 2, (edgePt(a, s1)[1] + edgePt(b, s2)[1]) / 2]);
      });
      if (links.length) {
        setLinkSel(links);
        st.setSelection([...new Set(links.map((l) => l.host))]);
        protoUI.focus(links[0].rid);
        return;
      }
    }
    if (dr.kind === 'flow') {
      const fd = flowDrag;
      setFlowDrag(null);
      if (!dr.started) {
        // a click on the label plays the flow from its frame
        st.setSelection([dr.from]);
        runAction(ctx, 'view.present');
        return;
      }
      const name = st.docRef.current.nodes[dr.from]?.flow;
      if (!name) return;
      st.edit((d) => {
        setProps(d, dr.from, { flow: undefined });
        if (fd?.target) setProps(d, fd.target, { flow: name });
      });
      if (fd?.target) st.setSelection([fd.target]);
      return;
    }
    if (dr.kind === 'pencil') {
      setPencil(null);
      finishPencil(dr.pts, dr.parent);
      return;
    }
    if (dr.kind === 'create') {
      const type = CREATE_TYPE[dr.tool]!;
      if (dr.id) {
        // keep the drawn node with a real id
        // live steps restart from the drag's base, so build the final node once more with its real id
        const newId = uid();
        st.live((d) => {
          dr.build?.(d, newId);
          // a new frame or section takes in the loose layers it fully covers, like Figma
          if (type === 'FRAME' || type === 'SECTION') adoptCovered(d, newId);
        });
        st.end(true);
        st.setSelection([newId]);
        if (type === 'TEXT') startText(newId, true);
      } else {
        // a click: default size, centred on the click for shapes
        const d0 = st.docRef.current;
        const pa = d0.nodes[dr.parent] ? absPos(d0, dr.parent) : { x: 0, y: 0 };
        const def = type === 'TEXT' ? { w: 1, h: 1 } : type === 'FRAME' ? { w: 100, h: 100 } : type === 'SECTION' ? { w: 400, h: 300 } : type === 'LINE' || type === 'ARROW' ? { w: 100, h: 0 } : { w: 100, h: 100 };
        const id = st.edit((d) => {
          const n = makeNode(type, dr.parent, { x: dr.px - pa.x - (type === 'TEXT' ? 0 : def.w / 2), y: dr.py - pa.y - (type === 'TEXT' ? 0 : def.h / 2), ...def });
          if (type === 'TEXT') n.y -= 10;
          n.name = autoName(d.doc, n);
          systemDefaults(d.doc, n);
          d.add(n);
          return n.id;
        });
        st.setSelection([id]);
        if (type === 'TEXT') startText(id, true);
      }
      st.setTool('MOVE');
      return;
    }
    if (dr.kind === 'move') {
      if (!dr.started) {
        // a plain click on something inside the selection box selects just that thing
        const { target } = targetAt(p.x, p.y, e.metaKey || e.ctrlKey);
        if (!e.shiftKey && target && st.selRef.current.length > 1 && st.selRef.current.includes(target)) st.setSelection([target]);
        return;
      }
      dropMove(dr, p);
      st.end(true);
      return;
    }
    if (dr.kind === 'resize' || dr.kind === 'line-end' || dr.kind === 'rotate' || dr.kind === 'fxpoint') st.end(true);
  };

  function dropMove(dr: Extract<Drag, { kind: 'move' }>, p: { x: number; y: number }) {
    st.live((d) => {
      // replay the last step, then settle the parent
      const exclude = new Set(dr.ids);
      const first = d.get(dr.ids[0]);
      if (!first) return;
      const over = dropContainerAt(d.doc, st.pageRef.current, p.x, p.y, dr.ids, dr.altFrom);
      const parent = first.parent;
      const parentNode = d.get(parent);
      const alParent = parentNode && isFrameish(parentNode) && parentNode.layout !== 'NONE' && !first.absolute;
      const lastDoc = st.docRef.current;
      // positions from the last live step
      for (const id of dr.ids) {
        const ln = lastDoc.nodes[id];
        if (ln && d.get(id)) setProps(d, id, { x: ln.x, y: ln.y, ...(ln.absolute !== d.get(id)!.absolute ? { absolute: ln.absolute } : {}) });
      }
      if (alParent && (over === parent || isOverSelf(d.doc, over, dr.ids))) {
        const { anchor } = insertionLine(d.doc, parent, p, exclude);
        const k = d.kids(parent);
        const moving = k.filter((c) => exclude.has(c));
        const rest = k.filter((c) => !exclude.has(c));
        const at = anchor ? rest.indexOf(anchor) : rest.length;
        rest.splice(at, 0, ...moving);
        k.splice(0, k.length, ...rest);
        for (const id of dr.ids) if (d.get(id)?.absolute) d.mut(id).absolute = false;
        return;
      }
      const target = isOverSelf(d.doc, over, dr.ids) ? parent : over;
      const tNode = d.get(target);
      // an ⌥-dragged variant dropped back inside its own set becomes a new variant, not an instance (Figma)
      if (tNode?.type === 'COMPONENT_SET' && dr.altFrom) {
        for (const id of [...dr.ids]) {
          const main = dr.altFrom[id];
          const inst = d.get(id);
          if (!main || !inst || d.get(main)?.parent !== target) continue;
          const abs = absPos(d.doc, id);
          const sp = absPos(d.doc, target);
          const [copy] = duplicate(d, [main], { x: 0, y: 0 });
          d.remove(id);
          if (copy) {
            const cm = d.mut(copy);
            cm.x = Math.round(abs.x - sp.x);
            cm.y = Math.round(abs.y - sp.y);
            dr.ids = dr.ids.map((i) => (i === id ? copy : i));
          }
        }
        st.setSelection(dr.ids);
        return;
      }
      const leftSets = new Set<string>();
      for (const id of dr.ids) {
        const n = d.get(id)!;
        if (insideInstance(d.doc, id)) continue;
        if (target !== n.parent) {
          let index: number | undefined;
          if (tNode && isFrameish(tNode) && tNode.layout !== 'NONE') {
            const { anchor } = insertionLine(d.doc, target, p, exclude);
            index = anchor ? d.kids(target).indexOf(anchor) : undefined;
          }
          const fromSet = n.type === 'COMPONENT' && d.get(n.parent)?.type === 'COMPONENT_SET' ? d.get(n.parent)! : null;
          reparent(d, id, target, index);
          d.mut(id).absolute = false;
          if (fromSet) {
            // Figma: a variant dragged out of its set becomes a component named "Set/Variant"
            const values = Object.values(variantProps(n.name));
            d.mut(id).name = `${fromSet.name}/${values.length ? values.join(', ') : n.name}`;
            leftSets.add(fromSet.id);
          }
        } else if (n.absolute && alParent) {
          // dragged out and dropped back over its own frame
          d.mut(id).absolute = false;
        }
      }
      // a set with no variants left is gone; a set a variant moved inside fits it again
      for (const s of leftSets) if (!d.get(s)?.children.length) d.remove(s);
      for (const id of dr.ids) {
        const n = d.get(id);
        if (n && d.get(n.parent)?.type === 'COMPONENT_SET') fitSet(d, n.parent);
      }
    });
  }

  /* ---------- helpers for creation ---------- */
  /** A frame or section drawn over loose things takes them in. */
  function adoptCovered(d: Draft, id: string) {
    const n = d.get(id)!;
    const b = absBox(d.doc, id);
    const sibs = (d.get(n.parent)?.children ?? d.page(n.parent)?.children ?? []).filter((s) => s !== id);
    for (const s of sibs) {
      const sb = absBox(d.doc, s);
      if (sb.x >= b.x && sb.y >= b.y && sb.x + sb.w <= b.x + b.w && sb.y + sb.h <= b.y + b.h) reparent(d, s, id);
    }
  }

  function autoName(doc: BoardDoc, n: BNode): string {
    // text layers take their content as the name; everything else is numbered per kind
    return n.type === 'TEXT' ? 'Text' : nextName(doc, baseName(n.type));
  }

  /* ---------- text editing ---------- */
  function startText(id: string, fresh = false) {
    createdText.current = fresh ? id : null;
    st.begin();
    st.setEditingText(id);
    st.setSelection([id]);
  }
  const onTextChange = (id: string, text: string) => {
    st.live((d) => {
      const n = d.get(id)!;
      const patch: Partial<BNode> = { text };
      if (n.name === 'Text' || n.name === (st.docRef.current.nodes[id]?.text ?? '').slice(0, 60) || n.name === n.text?.slice(0, 60)) patch.name = text.slice(0, 60) || 'Text';
      setProps(d, id, patch);
    });
  };
  const onTextDone = () => {
    const id = st.editingText;
    st.setEditingText(null);
    if (!id) return;
    const n = st.docRef.current.nodes[id];
    if (n && !(n.text ?? '').trim()) {
      st.end(false);
      if (createdText.current === id) st.undo();
      else {
        st.edit((d) => d.remove(id));
        st.setSelection([]);
      }
    } else st.end(true);
    createdText.current = null;
  };
  // While the camera moves, the painted page rides on the GPU (no repaint per frame); ~150 ms after
  // it stops, the hint is dropped so the browser repaints once at full sharpness for the new zoom.
  const margin = 400;
  const pageEl = useRef<HTMLDivElement>(null);
  const guidesEl = useRef<HTMLDivElement>(null);
  const pixelEl = useRef<HTMLDivElement>(null);
  const settle = useRef(0);
  const panSettle = useRef(0);
  /** the on-screen set a background render is building (see onCamera) */
  const building = useRef('');
  /** Put the live camera on the DOM: the page, the layers that ride on it, and the overlays slid by
   *  how far the camera has panned since they were drawn. No React render. */
  const applyCamera = useCallback(() => {
    const c = st.getCamera();
    const d = drawnRef.current;
    const t = `translate(${c.x}px, ${c.y}px) scale(${c.zoom})`;
    if (pageEl.current) pageEl.current.style.transform = t;
    if (guidesEl.current) guidesEl.current.style.transform = t;
    if (commentEl.current) commentEl.current.style.transform = `translate(${c.x}px, ${c.y}px)`;
    if (pixelEl.current) pixelEl.current.style.backgroundPosition = `${c.x}px ${c.y}px`;
    const dx = c.x - d.x;
    const dy = c.y - d.y;
    const host = ref.current;
    if (!host) return;
    const slid = dx || dy ? `translate(${dx}px, ${dy}px)` : '';
    host.querySelectorAll<HTMLElement>('[data-pan-ov]').forEach((el) => (el.style.transform = slid));
    host.querySelectorAll<HTMLElement>('[data-guide-axis]').forEach((el) => (el.style.transform = !slid ? '' : el.dataset.guideAxis === 'x' ? `translateX(${dx}px)` : `translateY(${dy}px)`));
  }, [st]);
  /** the top-level layers on screen for a camera, as a key (see visibleKey below) */
  const cull = useRef({ page: null as unknown as typeof page, doc, size, key: '', fastPan: true });
  const visibleKeyFor = (c: Camera, pg: typeof page, d: BoardDoc, sz: { w: number; h: number }) =>
    pg.children
      .filter((id) => {
        const n = d.nodes[id];
        if (!n) return false;
        const x = c.x + n.x * c.zoom;
        const y = c.y + n.y * c.zoom;
        return x + n.w * c.zoom > -margin && y + n.h * c.zoom > -margin && x < sz.w + margin && y < sz.h + margin;
      })
      .join(',');
  useEffect(() => {
    const onCamera = () => {
      const els = [pageEl.current, commentEl.current].filter(Boolean) as HTMLElement[];
      els.forEach((x) => (x.style.willChange = 'transform'));
      window.clearTimeout(settle.current);
      settle.current = window.setTimeout(() => els.forEach((x) => (x.style.willChange = 'auto')), 150);
      const c = st.getCamera();
      const d = drawnRef.current;
      const k = cull.current;
      window.clearTimeout(panSettle.current);
      // a zoom (handles keep their screen size): draw now, in this frame
      // (a gradient's / crop's handles live in a portal outside the canvas: they redraw too)
      if (c.zoom !== d.zoom || !k.fastPan || document.querySelector('[data-paint-handles]')) {
        flushSync(() => setDrawnCam(c));
        return;
      }
      // a pan: slide everything; draw the overlays for the new position once it stops
      applyCamera();
      // layers coming on screen (they are drawn 400px ahead): built in the background, a slice per frame,
      // so mounting a frame full of layers never stalls the pan
      const want = visibleKeyFor(c, k.page, k.doc, k.size);
      if (want !== k.key && want !== building.current) {
        building.current = want;
        startTransition(() => setDrawnCam(c));
      }
      panSettle.current = window.setTimeout(() => setDrawnCam(st.getCamera()), 120);
    };
    const off = st.subscribeCamera(onCamera);
    return () => {
      off();
      window.clearTimeout(panSettle.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, applyCamera]);
  /** a press right after a pan: draw the overlays where they are before the press is handled */
  const settleNow = () => {
    const c = st.getCamera();
    if (c === drawnRef.current) return;
    window.clearTimeout(panSettle.current);
    flushSync(() => setDrawnCam(c));
  };
  // comment pins: positions depend on zoom only; panning just slides their container
  const commentEl = useRef<HTMLDivElement>(null);
  // pinned comments follow their layer: resolve positions against the current document
  const pageComments = useMemo(() => (doc.comments ?? []).filter((cm) => cm.page === page.id && !cm.resolved).map((cm) => (cm.node ? { ...cm, ...commentPos(doc, cm) } : cm)), [doc, page.id]);
  const openRef = useRef(openComment);
  openRef.current = openComment;
  const toggleComment = useCallback((id: string) => {
    setOpenComment(openRef.current === id ? null : id);
    setDraftComment(null);
  }, []);
  // stable handles for the memoised page layer: panning and zooming must not re-render every layer
  const textCb = useRef({ onTextChange, onTextDone });
  textCb.current = { onTextChange, onTextDone };
  const stableTextChange = useCallback((id: string, text: string) => textCb.current.onTextChange(id, text), []);
  const stableTextDone = useCallback(() => textCb.current.onTextDone(), []);
  // draw only top-level layers that are on screen (plus a margin); the rest cost paint on every move.
  // The list is keyed by its contents, so the memoised page layer re-renders only when it changes.
  const visibleKey = visibleKeyFor(st.getCamera(), page, doc, size);
  // the Interaction card is clamped to the view, so it can't just slide: redraw every pan frame while it is open
  const fastPan = !(proto && pui.focus);
  // on commit: what is on screen now. Then the live camera again — a render with the drawn camera must not undo it.
  useLayoutEffect(() => {
    drawnRef.current = cam;
    cull.current = { page, doc, size, key: visibleKey, fastPan };
    applyCamera();
  });
  const visibleIds = useMemo(() => (visibleKey ? visibleKey.split(',') : []), [visibleKey]);
  const onScreen = useMemo(() => new Set(visibleIds), [visibleIds]);
  const guideNodes = useMemo(() => (view.guides ? Object.values(doc.nodes).filter((n) => n.guides?.some((g) => g.visible) && n.visible && pageOfNode(doc, n.id) === page.id) : []), [view.guides, doc, page.id]);

  /* ---------- pen & pencil ---------- */
  function finishPen(close: boolean) {
    const cur = penRef.current;
    setPen(null);
    if (!cur || cur.pts.length < 2) return;
    const pts = cur.pts;
    const xs = pts.flatMap((q) => [q.x, q.x + q.hx, q.x - q.hx]);
    const ys = pts.flatMap((q) => [q.y, q.y + q.hy, q.y - q.hy]);
    const bx = Math.min(...pts.map((q) => q.x));
    const by = Math.min(...pts.map((q) => q.y));
    const bw = Math.max(1, Math.max(...pts.map((q) => q.x)) - bx);
    const bh = Math.max(1, Math.max(...pts.map((q) => q.y)) - by);
    void xs;
    void ys;
    const f = (v: number) => Math.round(v * 100) / 100;
    let dpath = `M${f(pts[0].x - bx)} ${f(pts[0].y - by)}`;
    const seg = (a: PenPt, b: PenPt) => {
      if (!a.hx && !a.hy && !b.hx && !b.hy) return ` L${f(b.x - bx)} ${f(b.y - by)}`;
      return ` C${f(a.x + a.hx - bx)} ${f(a.y + a.hy - by)} ${f(b.x - b.hx - bx)} ${f(b.y - b.hy - by)} ${f(b.x - bx)} ${f(b.y - by)}`;
    };
    for (let i = 1; i < pts.length; i++) dpath += seg(pts[i - 1], pts[i]);
    if (close) dpath += seg(pts[pts.length - 1], pts[0]) + ' Z';
    const d0 = st.docRef.current;
    const pa = d0.nodes[cur.parent] ? absPos(d0, cur.parent) : { x: 0, y: 0 };
    const id = st.edit((d) => {
      const n = makeNode('VECTOR', cur.parent, { x: bx - pa.x, y: by - pa.y, w: bw, h: bh }, { path: dpath, viewBox: [bw, bh], fills: [], name: nextName(d.doc, 'Vector') });
      if (close) n.fills = [solid('#D9D9D9')];
      d.add(n);
      return n.id;
    });
    st.setSelection([id]);
    st.setTool('MOVE');
  }

  function finishPencil(raw: [number, number][], parent: string) {
    if (raw.length < 2) return;
    // thin the points, then draw smooth quadratic curves through the midpoints
    const pts: [number, number][] = [raw[0]];
    for (const q of raw.slice(1)) {
      const last = pts[pts.length - 1];
      if (Math.hypot(q[0] - last[0], q[1] - last[1]) * st.camRef.current.zoom > 3) pts.push(q);
    }
    if (pts.length < 2) pts.push(raw[raw.length - 1]);
    const bx = Math.min(...pts.map((q) => q[0]));
    const by = Math.min(...pts.map((q) => q[1]));
    const bw = Math.max(1, Math.max(...pts.map((q) => q[0])) - bx);
    const bh = Math.max(1, Math.max(...pts.map((q) => q[1])) - by);
    const f = (v: number) => Math.round(v * 100) / 100;
    let dp = `M${f(pts[0][0] - bx)} ${f(pts[0][1] - by)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      dp += ` Q${f(pts[i][0] - bx)} ${f(pts[i][1] - by)} ${f(mx - bx)} ${f(my - by)}`;
    }
    const last = pts[pts.length - 1];
    dp += ` L${f(last[0] - bx)} ${f(last[1] - by)}`;
    const d0 = st.docRef.current;
    const pa = d0.nodes[parent] ? absPos(d0, parent) : { x: 0, y: 0 };
    const id = st.edit((d) => {
      const n = makeNode('VECTOR', parent, { x: bx - pa.x, y: by - pa.y, w: bw, h: bh }, { path: dp, viewBox: [bw, bh], fills: [], strokeWeight: 2, name: nextName(d.doc, 'Vector') });
      d.add(n);
      return n.id;
    });
    st.setSelection([id]);
  }

  /* ---------- double click ---------- */
  const onDoubleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-overlay-ui]')) return;
    if (tool !== 'MOVE' && tool !== 'SCALE') return;
    const p = toPage(e.clientX, e.clientY);
    const d = st.docRef.current;
    const chain = hitTest(d, st.pageRef.current, p.x, p.y, 3 / cam.zoom);
    if (!chain.length) return;
    const sel = st.selRef.current;
    const leaf = chain[chain.length - 1];
    // double-clicking a selected layer with an image (and nothing inside it) enters crop mode, as in Figma
    if (sel.length === 1 && sel[0] === leaf && !d.nodes[leaf].children.length && d.nodes[leaf].type !== 'TEXT' && d.nodes[leaf].type !== 'VECTOR' && enterCrop(st, leaf)) return;
    // double-clicking the selected vector edits its points
    if (sel.length === 1 && chain.includes(sel[0]) && d.nodes[sel[0]].type === 'VECTOR' && d.nodes[sel[0]].path) {
      const v = d.nodes[sel[0]];
      if (v.viewBox && (v.viewBox[0] !== v.w || v.viewBox[1] !== v.h)) {
        // work in the layer's own pixels so a drag moves a point exactly as far as the pointer
        st.edit((dd) => {
          const m = dd.mut(v.id);
          m.path = serialize(toPixelSpace(v.path!, v.w, v.h, v.viewBox));
          m.viewBox = [v.w, v.h];
        });
      }
      setVedit(v.id);
      return;
    }
    if (sel.length === 1 && sel[0] === leaf && d.nodes[leaf].type === 'TEXT') {
      startText(leaf);
      return;
    }
    const at = sel.length === 1 ? chain.indexOf(sel[0]) : -1;
    const next = at >= 0 && at < chain.length - 1 ? chain[at + 1] : resolveTarget(d, chain, sel, false);
    if (!next) return;
    if (d.nodes[next].type === 'TEXT' && (sel[0] === next || at >= 0)) {
      startText(next);
      return;
    }
    st.setSelection([next]);
  };

  /* ---------- context menu ---------- */
  const onCtx = (e: React.MouseEvent) => {
    e.preventDefault();
    const p = toPage(e.clientX, e.clientY);
    const { target } = targetAt(p.x, p.y, e.metaKey || e.ctrlKey);
    if (target && !st.selRef.current.includes(target)) st.setSelection([target]);
    const r = ref.current!.getBoundingClientRect();
    void r;
    onContextMenu(e.clientX, e.clientY, { x: p.x, y: p.y });
  };

  /* ---------- drop images ---------- */
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    const comp = e.dataTransfer.getData('application/x-board-component');
    const p = toPage(e.clientX, e.clientY);
    // from the Playbook panel: a Library variation or an icon
    const variation = e.dataTransfer.getData('application/x-board-variation');
    if (variation) {
      const { item, variation: vid } = JSON.parse(variation) as { item: string; variation: string };
      void import('./PlaybookPanel').then(async ({ insertVariation }) => {
        const { api } = await import('../lib/api');
        const it = (await api.library()).find((x) => x.id === item);
        const v = it?.variations.find((x) => x.id === vid);
        if (it && v) await insertVariation(ctx, it, v, { x: p.x, y: p.y });
      });
      return;
    }
    const icon = e.dataTransfer.getData('application/x-board-icon');
    if (icon) {
      void import('./PlaybookPanel').then(({ insertIcon }) => insertIcon(ctx, icon, { x: p.x, y: p.y }));
      return;
    }
    if (comp && st.docRef.current.nodes[comp]) {
      const d0 = st.docRef.current;
      const parent = containerAt(d0, st.pageRef.current, p.x, p.y, new Set());
      const pa = d0.nodes[parent] ? absPos(d0, parent) : { x: 0, y: 0 };
      const c = d0.nodes[comp];
      if (ancestors(d0, parent).includes(comp) || parent === comp) return;
      const id = st.edit((d) => createInstance(d, comp, parent, p.x - pa.x - c.w / 2, p.y - pa.y - c.h / 2));
      st.setSelection([id]);
      return;
    }
    if (files.length) void placeImages(ctx, files, p);
  };

  /* ---------- overlay geometry ---------- */
  const selNodes = selection.map((i) => doc.nodes[i]).filter(Boolean);
  const single = selNodes.length === 1 ? selNodes[0] : null;
  // the Prototype tab has no resize handles (Figma): the connection nodes and ends take that place
  const showHandles = !st.editingText && !vedit && selNodes.length > 0 && (tool === 'MOVE' || tool === 'SCALE') && !moving && !proto;
  const selBox = selNodes.length ? unionBox(selNodes.map((n) => absBox(doc, n.id))) : null;

  const poly = (id: string) =>
    corners(doc, id)
      .map(([x, y]) => `${sx(x)},${sy(y)}`)
      .join(' ');

  const labels = useMemo(() => {
    const out: BNode[] = [];
    const walk = (ids: string[]) => {
      for (const id of ids) {
        const n = doc.nodes[id];
        if (!n || !n.visible) continue;
        if (isFrameish(n) || n.type === 'SECTION') out.push(n);
        if (n.type === 'SECTION') walk(n.children);
      }
    };
    walk(page.children);
    return out;
  }, [doc, page]);

  const cursor = panning ? 'grabbing' : space || tool === 'HAND' ? 'grab' : tool === 'TEXT' ? 'text' : tool === 'COMMENT' ? 'copy' : tool === 'MOVE' || tool === 'SCALE' ? 'default' : 'crosshair';

  /* Figma's constraint hint: dashed lines from a selected layer to its frame's left and top edges */
  const constraintLines = (() => {
    if (!single || moving || st.editingText || drag.current) return [] as [number, number, number, number][];
    const par = doc.nodes[single.parent];
    if (!par || !(isFrameish(par) || par.type === 'SECTION') || (par.layout !== 'NONE' && !single.absolute)) return [];
    const a = absBox(doc, single.id);
    const pp = absPos(doc, par.id);
    const out: [number, number, number, number][] = [];
    if (a.x > pp.x + 0.5) out.push([pp.x, a.y + a.h / 2, a.x, a.y + a.h / 2]);
    if (a.y > pp.y + 0.5) out.push([a.x + a.w / 2, pp.y, a.x + a.w / 2, a.y]);
    return out;
  })();

  /* measurement with ⌥ */
  const measure = useMemo(() => {
    if (!alt || !selBox || drag.current) return null;
    let other: Box | null = null;
    // pointer inside the selected frame: measure to the child under it (padding, like Figma)
    const pt = lastPointer.current;
    const chain = single && pt ? hitTest(doc, page.id, pt.x, pt.y) : [];
    const at = single ? chain.indexOf(single.id) : -1;
    if (at >= 0 && at < chain.length - 1) other = absBox(doc, chain[at + 1]);
    else if (hover && !selection.includes(hover)) other = absBox(doc, hover);
    else if (single && doc.nodes[single.parent]) other = { ...absPos(doc, single.parent), w: doc.nodes[single.parent].w, h: doc.nodes[single.parent].h };
    if (!other) return null;
    return measureLines(selBox, other);
  }, [alt, hover, selBox, single, doc, selection, page.id, pointerTick]);

  return (
    <div
      ref={ref}
      className="relative h-full w-full touch-none select-none overflow-hidden outline-none"
      style={{ background: page.bg, cursor }}
      onPointerDownCapture={settleNow}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onLostPointerCapture={(e) => drag.current && onPointerUp(e)}
      onPointerLeave={() => !drag.current && setHover(null)}
      onDoubleClick={onDoubleClick}
      onContextMenu={onCtx}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      data-board-canvas
    >
      {/* the page */}
      <div ref={pageEl} style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom})` }}>
        <PageLayer ids={visibleIds} doc={doc} editing={st.editingText} onTextChange={stableTextChange} onTextDone={stableTextDone} />
      </div>

      {/* grid settings open: the grid's tracks, the picked one highlighted (Figma) */}
      <div data-pan-ov className="pointer-events-none absolute inset-0">
        <GridTracks doc={doc} cam={cam} />
      </div>
      {/* layout guides ride on the page transform */}
      {view.guides && (
        <div ref={guidesEl} className="pointer-events-none absolute left-0 top-0" style={{ transformOrigin: '0 0', transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom})` }}>
          {guideNodes.map((n) => (
              <GuideView key={n.id} n={n} at={absPos(doc, n.id)} zoom={cam.zoom} />
            ))}
        </div>
      )}
      {view.pixelGrid && cam.zoom >= 8 && (
        <div
          ref={pixelEl}
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.09) 1px, transparent 1px)',
            backgroundSize: `${cam.zoom}px ${cam.zoom}px`,
            backgroundPosition: `${cam.x}px ${cam.y}px`,
            mixBlendMode: 'difference',
          }}
        />
      )}
      {view.outlines && <style>{OUTLINE_CSS}</style>}

      {/* everything drawn in screen space over the layers: slid by transform while a pan runs (see onCamera).
          The box itself takes no presses; what is inside keeps its own (PAN_OV_CSS). */}
      <style>{PAN_OV_CSS}</style>
      <div data-pan-ov className="absolute inset-0" style={{ pointerEvents: 'none' }}>
      {/* outlines, guides, marquee */}
      <svg className="pointer-events-none absolute inset-0" width={size.w} height={size.h} style={{ overflow: 'visible' }}>
        {dropTarget && doc.nodes[dropTarget] && <polygon points={poly(dropTarget)} fill="none" stroke={BLUE} strokeWidth={2} />}
        {/* prototype connections: hotspot → destination, drawn while the Prototype tab is open (Figma's noodles) */}
        {proto &&
          // picked connections draw last, so their ends sit on top where several connections share an edge
          hotspots(doc, page.id)
            .flatMap((h) =>
              reactionsOf(h).flatMap((r) =>
                navigations(r).flatMap(({ act, path }) => {
                const ai = path.join('.');
                const dst = act.destination!;
                if (!doc.nodes[dst] || pageOfNode(doc, dst) !== page.id) return [];
                if (noodle?.edits?.some((l) => sameLink(l, { host: h.id, rid: r.id, path, dst }))) return []; // being re-routed: drawn live below
                const a = absBox(doc, h.id);
                const bb = absBox(doc, dst);
                const [s1, s2] = facing(a, bb);
                const [px1, py1] = edgePt(a, s1);
                const [px2, py2] = edgePt(bb, s2);
                const x1 = sx(px1);
                const y1 = sy(py1);
                const x2 = sx(px2);
                const y2 = sy(py2);
                const d = curve(x1, y1, s1, x2, y2, s2);
                const me: Link = { host: h.id, rid: r.id, path, dst };
                const picked = linkSel.some((l) => sameLink(l, me));
                const lit = picked || (!linkSel.length && selection.includes(h.id));
                return [[picked, (
                  <g key={`${h.id}-${r.id}-${ai}`} data-proto-link data-proto-picked={picked || undefined} className={lit ? 'opacity-100' : 'opacity-80'}>
                    {/* clicking a connection selects its hotspot and opens the interaction's details (Figma) */}
                    <path
                      d={d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={12}
                      style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        // ⇧-click adds to the selected connections (Figma); a click selects just this one
                        const next = e.shiftKey ? (picked ? linkSel.filter((l) => !sameLink(l, me)) : [...linkSel, me]) : [me];
                        setLinkSel(next);
                        st.setSelection([...new Set(next.map((l) => l.host))]);
                        protoUI.focus(next.length ? (e.shiftKey ? me.rid : r.id) : null);
                      }}
                    />
                    <path d={d} fill="none" stroke={picked ? '#5fb8ff' : BLUE} strokeWidth={lit ? 2.5 : 2} />
                    <circle cx={x1} cy={y1} r={4} fill="#fff" stroke={BLUE} strokeWidth={2} />
                    <polygon points={arrowhead(x2, y2, s2)} fill={BLUE} />
                    {/* the end of a connection drags to another frame, or off the frames to remove it (Figma) */}
                    <circle
                      cx={x2}
                      cy={y2}
                      r={8}
                      fill="transparent"
                      data-proto-end={`${h.id}:${r.id}:${ai}`}
                      style={{ pointerEvents: 'all', cursor: 'grab' }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        ref.current!.setPointerCapture(e.pointerId);
                        const p = toPage(e.clientX, e.clientY);
                        // dragging a selected connection's end moves every selected connection
                        const edits = picked ? linkSel : [me];
                        drag.current = { kind: 'noodle', from: h.id, ids: [h.id], side: s1, edits };
                        setNoodle({ from: h.id, x: p.x, y: p.y, target: dst, side: s1, edits });
                      }}
                    />
                  </g>
                )] as [boolean, ReactNode]];
                }),
              ),
            )
            .sort((a, b) => Number(a[0]) - Number(b[0]))
            .map(([, el]) => el)}
        {/* Prototype mode: the hovered layer's matches in other frames — what Smart animate will pair it with (Figma) */}
        {proto &&
          hover &&
          !noodle &&
          doc.nodes[hover] &&
          matchesOf(doc, hover, screensOf(doc, page.id)).map((id) => <polygon key={`m${id}`} data-proto-match={id} points={poly(id)} fill="rgba(13,153,255,0.06)" stroke={BLUE} strokeWidth={1.5} strokeDasharray="4 3" />)}
        {flowDrag && flowDrag.target && doc.nodes[flowDrag.target] && <polygon points={poly(flowDrag.target)} fill="rgba(13,153,255,0.08)" stroke={BLUE} strokeWidth={2} />}
        {noodle &&
          doc.nodes[noodle.from] &&
          (() => {
            const x2 = sx(noodle.x);
            const y2 = sy(noodle.y);
            const s2: Side = noodle.side === 'l' ? 'r' : noodle.side === 'r' ? 'l' : noodle.side === 't' ? 'b' : 't';
            const starts: [string, Side][] = noodle.edits?.length ? noodle.edits.map((l) => [l.host, noodle.side] as [string, Side]) : [[noodle.from, noodle.side]];
            const a = absBox(doc, noodle.from);
            const [px1, py1] = edgePt(a, noodle.side);
            const x1 = sx(px1);
            const y1 = sy(py1);
            return (
              <g data-proto-drag>
                {noodle.target && doc.nodes[noodle.target] && <polygon points={poly(noodle.target)} fill="rgba(13,153,255,0.08)" stroke={BLUE} strokeWidth={2} />}
                {starts.map(([host, side], i) => {
                  if (!doc.nodes[host]) return null;
                  const hb = absBox(doc, host);
                  const s1 = noodle.target ? facing(hb, absBox(doc, noodle.target))[0] : side;
                  const [hx, hy] = edgePt(hb, s1);
                  return <path key={i} d={curve(sx(hx), sy(hy), s1, x2, y2, s2)} fill="none" stroke={BLUE} strokeWidth={2} />;
                })}
                <circle cx={x1} cy={y1} r={4} fill={BLUE} />
                <circle cx={x2} cy={y2} r={4} fill={BLUE} />
              </g>
            );
          })()}
        {hover && doc.nodes[hover] && !selection.includes(hover) && !drag.current && <polygon points={poly(hover)} fill="none" stroke={tint(doc.nodes[hover])} strokeWidth={2} />}
        {st.layerHover && st.layerHover !== hover && doc.nodes[st.layerHover] && pageOfNode(doc, st.layerHover) === page.id && <polygon points={poly(st.layerHover)} fill="none" stroke={tint(doc.nodes[st.layerHover])} strokeWidth={2} />}
        {selNodes.map((n) => (
          <polygon key={n.id} points={poly(n.id)} fill="none" stroke={tint(n)} strokeWidth={1} />
        ))}
        {constraintLines.map((l, i) => (
          <line key={`c${i}`} x1={sx(l[0])} y1={sy(l[1])} x2={sx(l[2])} y2={sy(l[3])} stroke={BLUE} strokeWidth={1} strokeDasharray="3 3" />
        ))}
        {selNodes.length > 1 && selBox && <rect x={sx(selBox.x)} y={sy(selBox.y)} width={selBox.w * cam.zoom} height={selBox.h * cam.zoom} fill="none" stroke={BLUE} strokeWidth={1} />}
        {guides.lines.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={sx(x1)} y1={sy(y1)} x2={sx(x2)} y2={sy(y2)} stroke={RED} strokeWidth={1} />
        ))}
        {insertLine && <line x1={sx(insertLine[0])} y1={sy(insertLine[1])} x2={sx(insertLine[2])} y2={sy(insertLine[3])} stroke={BLUE} strokeWidth={3} strokeLinecap="round" />}
        {marquee && <rect x={sx(marquee.x)} y={sy(marquee.y)} width={marquee.w * cam.zoom} height={marquee.h * cam.zoom} fill="rgba(13,153,255,0.08)" stroke={BLUE} strokeWidth={1} />}
        {measure?.map((m, i) => (
          <g key={i}>
            <line x1={sx(m.x1)} y1={sy(m.y1)} x2={sx(m.x2)} y2={sy(m.y2)} stroke={RED} strokeWidth={1} />
          </g>
        ))}
        {pen && <PenPreview pen={pen} sx={sx} sy={sy} />}
        {pencil && <polyline points={pencil.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} fill="none" stroke="#000" strokeWidth={2 * cam.zoom} strokeLinejoin="round" strokeLinecap="round" />}
      </svg>
      {gapMarks.map((m, i) => (
        <GapMarkView key={`g${i}`} m={m} sx={sx} sy={sy} />
      ))}
      {measure?.map((m, i) => (
        <Pill key={i} x={sx((m.x1 + m.x2) / 2)} y={sy((m.y1 + m.y2) / 2)} color={RED}>
          {m.v < 0 ? `−${Math.round(-m.v)}` : Math.round(m.v)}
        </Pill>
      ))}

      {/* frame & section names */}
      {labels.map((n) => {
        // only the names of layers that are drawn (a section's frames go with their section)
        let top0 = n;
        while (doc.nodes[top0.parent]) top0 = doc.nodes[top0.parent];
        if (!onScreen.has(top0.id)) return null;
        const p = absPos(doc, n.id);
        const left = sx(p.x);
        const top = sy(p.y);
        const width = n.w * cam.zoom;
        const selected = selection.includes(n.id);
        const comp = n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'COMPONENT_SET';
        if (n.type === 'SECTION')
          return (
            <div
              key={n.id}
              data-overlay-ui
              data-section-title={n.id}
              className="absolute flex max-w-full items-center gap-1.5 text-[11px] font-medium"
              style={{ left, top: top - 30, maxWidth: Math.max(0, width), cursor: 'default' }}
              onPointerDown={(e) => labelDown(e, n.id)}
              onDoubleClick={() => setLabelRename(n.id)}
            >
              {/* Figma: the name in a white chip above the section, then its Dev Mode status */}
              <span className="truncate rounded-[5px] px-1.5 py-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" style={{ background: selected ? BLUE : '#fff', color: selected ? '#fff' : '#000' }}>
                {labelRename === n.id ? <InlineRename n={n} ctx={ctx} done={() => setLabelRename(null)} /> : n.name}
              </span>
              {(selected || n.devStatus) && (
                <button
                  type="button"
                  data-section-dev={n.devStatus ?? ''}
                  title={n.devStatus === 'READY_FOR_DEV' ? 'Ready for development' : n.devStatus === 'COMPLETED' ? 'Completed' : 'Mark as ready for dev'}
                  className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                  style={{ background: n.devStatus === 'READY_FOR_DEV' ? '#14AE5C' : n.devStatus === 'COMPLETED' ? '#e6e6e6' : '#fff', color: n.devStatus === 'READY_FOR_DEV' ? '#fff' : '#333' }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => runAction(ctx, 'sec.devStatus')}
                >
                  {n.devStatus === 'COMPLETED' ? <Check size={11} /> : <Code2 size={11} />}
                </button>
              )}
            </div>
          );
        if (width < 24) return null;
        const inSet = doc.nodes[n.parent]?.type === 'COMPONENT_SET';
        return (
          <div
            key={n.id}
            data-overlay-ui
            className="absolute flex items-center gap-1 truncate text-[11px] leading-none"
            style={{ left, top: top - 17, maxWidth: width, color: comp ? PURPLE : selected ? BLUE : '#8a8a8a', cursor: 'default', fontWeight: comp ? 500 : 400 }}
            onPointerDown={(e) => labelDown(e, n.id)}
            onDoubleClick={() => setLabelRename(n.id)}
          >
            {n.type === 'COMPONENT' && !inSet && <Component size={10} />}
            {n.type === 'COMPONENT_SET' && <LayoutGrid size={10} />}
            {n.type === 'INSTANCE' && <Diamond size={10} />}
            {n.madeBy && width > 80 && <TeamFaces m={n.madeBy} size={14} />}
            {labelRename === n.id ? <InlineRename n={n} ctx={ctx} done={() => setLabelRename(null)} /> : <span className="truncate">{n.name}</span>}
          </div>
        );
      })}

      {/* comments */}
      {view.comments && (
        <div ref={commentEl} className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${cam.x}px, ${cam.y}px)` }}>
          <CommentLayer comments={pageComments} zoom={cam.zoom} open={openComment} onToggle={toggleComment} />
        </div>
      )}
      {openComment && doc.comments?.find((cm) => cm.id === openComment) && (
        <CommentThread ctx={ctx} id={openComment} x={Math.min(sx(commentPos(doc, doc.comments.find((cm) => cm.id === openComment)!).x), size.w - 330)} y={sy(commentPos(doc, doc.comments.find((cm) => cm.id === openComment)!).y)} close={() => setOpenComment(null)} />
      )}
      {draftComment && (
        <CommentComposer
          x={Math.min(sx(draftComment.x), size.w - 300)}
          y={sy(draftComment.y)}
          close={() => setDraftComment(null)}
          post={(text) => {
            const id = uid();
            st.edit((d) => {
              d.doc.comments = [...(d.doc.comments ?? []), { id, page: page.id, x: draftComment.x, y: draftComment.y, ...anchorAt(d.doc, page.id, draftComment.x, draftComment.y), text, author: 'You', at: new Date().toISOString(), replies: [] }];
            });
            setDraftComment(null);
            setOpenComment(id);
          }}
        />
      )}

      {/* auto layout: padding and gap handles on the canvas */}
      {showHandles && single && isFrameish(single) && (single.layout === 'H' || single.layout === 'V' || single.layout === 'GRID') && !single.rotation && single.w * cam.zoom > 40 && single.h * cam.zoom > 24 && (
        <AutoLayoutHandles ctx={ctx} n={single} sx={sx} sy={sy} zoom={cam.zoom} altDown={alt} />
      )}

      {/* handles */}
      {showHandles && selBox && (
        <Handles
          ctx={ctx}
          single={single}
          selBox={selBox}
          sx={sx}
          sy={sy}
          zoom={cam.zoom}
          onResize={(h, e) => {
            e.stopPropagation();
            ref.current!.setPointerCapture(e.pointerId);
            const p = toPage(e.clientX, e.clientY);
            remember();
            st.begin();
            drag.current = { kind: 'resize', handle: h, px: p.x, py: p.y, ids: topmost(st.docRef.current, st.selRef.current) };
          }}
          onLineEnd={(end, e) => {
            e.stopPropagation();
            ref.current!.setPointerCapture(e.pointerId);
            st.begin();
            drag.current = { kind: 'line-end', end, id: single!.id };
          }}
          onRotate={(e) => {
            e.stopPropagation();
            ref.current!.setPointerCapture(e.pointerId);
            const p = toPage(e.clientX, e.clientY);
            const b = selBox;
            const cx = b.x + b.w / 2;
            const cy = b.y + b.h / 2;
            st.begin();
            drag.current = { kind: 'rotate', ids: topmost(st.docRef.current, st.selRef.current), cx, cy, a0: Math.atan2(p.y - cy, p.x - cx) };
          }}
        />
      )}

      {/* Figma's shape handles: polygon / star radius, count and ratio; an ellipse's arc */}
      {showHandles && single && !proto && <ShapeHandles ctx={ctx} n={single} sx={sx} sy={sy} zoom={cam.zoom} />}

      {/* Design tab: a progressive blur's two points on the layer while its card is open (Figma's handles) */}
      {fxOpen &&
        !proto &&
        selection.includes(fxOpen.node) &&
        (() => {
          const n = doc.nodes[fxOpen.node];
          const fx = n?.effects.find((x) => x.id === fxOpen.effect);
          if (!n || !fx || (fx.type !== 'LAYER_BLUR' && fx.type !== 'BACKGROUND_BLUR') || fx.blurType !== 'PROGRESSIVE') return null;
          const b = absBox(doc, n.id);
          const s = fx.startOffset ?? { x: 0.5, y: 0 };
          const t = fx.endOffset ?? { x: 0.5, y: 1 };
          const pts: ['start' | 'end', { x: number; y: number }][] = [
            ['start', s],
            ['end', t],
          ];
          const x1 = sx(b.x + s.x * b.w);
          const y1 = sy(b.y + s.y * b.h);
          const x2 = sx(b.x + t.x * b.w);
          const y2 = sy(b.y + t.y * b.h);
          return (
            <>
              <svg className="pointer-events-none absolute inset-0" width={size.w} height={size.h} style={{ overflow: 'visible' }}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={BLUE} strokeWidth={1.5} strokeDasharray="4 3" />
              </svg>
              {pts.map(([which, pt]) => (
                <div
                  key={which}
                  data-overlay-ui
                  data-fx-handle={which}
                  title={which === 'start' ? 'Blur starts here' : 'Blur ends here'}
                  className="absolute z-10 size-[12px] -translate-x-1/2 -translate-y-1/2 cursor-move rounded-full border-2 border-[#0d99ff] shadow"
                  style={{ left: sx(b.x + pt.x * b.w), top: sy(b.y + pt.y * b.h), background: which === 'start' ? '#fff' : BLUE }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    ref.current!.setPointerCapture(e.pointerId);
                    st.begin();
                    drag.current = { kind: 'fxpoint', id: n.id, effect: fx.id, which };
                  }}
                />
              ))}
            </>
          );
        })()}

      {vedit && doc.nodes[vedit] && <VectorEdit st={st} id={vedit} sx={sx} sy={sy} zoom={cam.zoom} onExit={() => setVedit(null)} />}

      {/* a gradient's handles while its popover is open, and image crop mode (Figma's paint editing on the canvas) */}
      {!proto && <PaintHandles st={st} host={ref} sx={sx} sy={sy} zoom={cam.zoom} />}

      {/* Prototype mode: Figma's flow label above each starting frame — click it to play from there */}
      {proto &&
        screensOf(doc, page.id)
          .filter((s) => doc.nodes[s]?.flow)
          .map((s) => {
            const b = absBox(doc, s);
            return (
              <button
                key={s}
                data-overlay-ui
                data-flow-label={s}
                className="absolute z-10 flex h-6 -translate-y-full cursor-grab items-center gap-1.5 rounded-[5px] bg-[#0d99ff] pl-2 pr-1.5 text-[11px] font-medium text-white shadow hover:bg-[#2aa5ff]"
                style={flowDrag?.from === s ? { left: sx(flowDrag.x) + 8, top: sy(flowDrag.y) - 4, opacity: 0.85 } : { left: sx(b.x), top: sy(b.y) - 22 }}
                title="Click to play this flow · drag onto another frame to move the starting point"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  ref.current!.setPointerCapture(e.pointerId);
                  drag.current = { kind: 'flow', from: s, sx: e.clientX, sy: e.clientY, started: false };
                }}
              >
                {doc.nodes[s].flow}
                <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-white/20 text-[9px]">▶</span>
              </button>
            );
          })}

      {/* Prototype mode: Figma's connection node on the selected (or hovered) layer — drag it onto a frame */}
      {proto &&
        !noodle &&
        !st.editingText &&
        (() => {
          const h = single ?? (hover && doc.nodes[hover] && pageOfNode(doc, hover) === page.id ? doc.nodes[hover] : null);
          // Figma: a section or a slice has no connection node (it can't start an interaction)
          if (!h || h.type === 'SECTION' || h.type === 'SLICE') return null;
          const b = absBox(doc, h.id);
          const [nx, ny] = edgePt(b, nodeSide);
          return (
            <div
              data-overlay-ui
              data-proto-node={h.id}
              data-proto-side={nodeSide}
              title="Drag to a frame to add an interaction"
              className="group absolute z-10 flex h-[16px] w-[16px] -translate-x-1/2 -translate-y-1/2 cursor-crosshair items-center justify-center rounded-full border-2 border-[#0d99ff] bg-white text-[12px] font-semibold leading-none text-[#0d99ff] shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:h-[18px] hover:w-[18px]"
              style={{ left: sx(nx), top: sy(ny) }}
              onPointerDown={(e) => {
                e.stopPropagation();
                ref.current!.setPointerCapture(e.pointerId);
                const p = toPage(e.clientX, e.clientY);
                // several selected hotspots connect together when one node is dragged (Figma's bulk connections)
                const ids = selection.includes(h.id) ? selection.filter((i) => doc.nodes[i]) : [h.id];
                setLinkSel([]);
                protoUI.focus(null);
                drag.current = { kind: 'noodle', from: h.id, ids, side: nodeSide };
                setNoodle({ from: h.id, x: p.x, y: p.y, target: null, side: nodeSide });
              }}
            >
              <span className="opacity-0 group-hover:opacity-100">+</span>
            </div>
          );
        })()}

      {/* Prototype mode: a Manual overlay's ghost on the canvas while its interaction is open (Figma) — drag to place it */}
      {proto &&
        pui.focus &&
        !noodle &&
        (() => {
          const host = selNodes.find((n) => reactionsOf(n).some((r) => r.id === pui.focus));
          const r = host && reactionsOf(host).find((x) => x.id === pui.focus);
          if (!host || !r) return null;
          const screensHere = screensOf(doc, page.id);
          const scr = [host.id, ...ancestors(doc, host.id)].find((x) => screensHere.includes(x));
          return overlayActions(r).map(({ act, path }) => {
            const o = doc.nodes[act.destination!];
            const s = overlayOf(o?.overlay);
            if (!o || s.position !== 'MANUAL') return null;
            const hb = absBox(doc, host.id);
            const sb = scr ? absBox(doc, scr) : hb;
            const at = act.overlayRelativePosition ? { x: hb.x + act.overlayRelativePosition.x, y: hb.y + act.overlayRelativePosition.y } : { x: sb.x + s.x, y: sb.y + s.y };
            return (
              <OverlayGhost
                key={path.join('.')}
                box={{ x: sx(at.x), y: sy(at.y), w: o.w * cam.zoom, h: o.h * cam.zoom }}
                zoom={cam.zoom}
                snapX={[sx(sb.x), sx(sb.x + sb.w / 2), sx(sb.x + sb.w)]}
                snapY={[sy(sb.y), sy(sb.y + sb.h / 2), sy(sb.y + sb.h)]}
                onCommit={(dx, dy) =>
                  st.edit((d) => {
                    const n = d.get(host.id);
                    if (!n) return;
                    const rel = { x: Math.round(at.x + dx - hb.x), y: Math.round(at.y + dy - hb.y) };
                    setProps(d, host.id, { reactions: reactionsOf(n).map((x) => (x.id === r.id ? patchAction(x, path, { overlayRelativePosition: rel }) : x)) });
                  })
                }
              />
            );
          });
        })()}

      {/* Prototype mode: Figma's floating Interaction card for the connection just drawn or clicked */}
      {proto &&
        pui.focus &&
        !noodle &&
        (() => {
          const host = selNodes.find((n) => reactionsOf(n).some((r) => r.id === pui.focus));
          const r = host && reactionsOf(host).find((x) => x.id === pui.focus);
          if (!host || !r) return null;
          const a = absBox(doc, host.id);
          const nav = navigations(r)[0];
          const dstBox = nav && doc.nodes[nav.act.destination!] ? absBox(doc, nav.act.destination!) : null;
          const side = dstBox ? facing(a, dstBox)[0] : nodeSide;
          const [ax, ay] = edgePt(a, side);
          // below the hotspot, centred on the connection's edge, so the card never covers a connection end — unless dragged elsewhere
          // a conditional interaction gets Figma's wider two-pane card (440)
          const cw = r.actions.some((x) => x.type === 'CONDITIONAL') ? 440 : 320;
          const left = cardPos ? cardPos.x : Math.max(8, Math.min(size.w - cw - 8, sx(ax) - cw / 2));
          const top = cardPos ? cardPos.y : Math.max(8, Math.min(size.h - 420, Math.max(sy(ay), sy(a.y + a.h)) + 12));
          const write = (rs: Reaction[]) => st.edit((d) => setProps(d, host.id, { reactions: rs.length ? rs : undefined, link: undefined, linkMode: undefined }));
          const screensHere = screensOf(doc, page.id);
          const dsts = linkSel.map((l) => l.dst);
          const selected =
            linkSel.length > 1
              ? {
                  count: linkSel.length,
                  destination: dsts.every((x) => x === dsts[0]) ? dsts[0] : null,
                  mixed: !dsts.every((x) => x === dsts[0]),
                  options: screensHere.map((s) => ({ value: s, label: doc.nodes[s].name })),
                  onRetarget: (dst: string) => {
                    const links = linkSel;
                    st.edit((d) => {
                      for (const hid of new Set(links.map((l) => l.host))) {
                        const n = d.get(hid);
                        if (!n) continue;
                        let rs = reactionsOf(n);
                        for (const l of links.filter((x) => x.host === hid)) rs = rs.map((x) => (x.id !== l.rid ? x : retarget(x, l.path, dst)));
                        setProps(d, hid, { reactions: rs });
                      }
                    });
                    setLinkSel(links.map((l) => ({ ...l, dst })));
                  },
                }
              : undefined;
          return (
            <div data-overlay-ui className="absolute z-20" style={{ left, top }}>
              <InteractionCard
                ctx={ctx}
                node={host}
                r={r}
                selected={selected}
                maxHeight={size.h - top - 12}
                onHeaderPointerDown={(e) => {
                  e.stopPropagation();
                  cardDrag.current = { sx: e.clientX, sy: e.clientY, x: left, y: top };
                  const move = (ev: PointerEvent) => cardDrag.current && setCardPos({ x: cardDrag.current.x + ev.clientX - cardDrag.current.sx, y: cardDrag.current.y + ev.clientY - cardDrag.current.sy });
                  const up = () => {
                    cardDrag.current = null;
                    window.removeEventListener('pointermove', move);
                    window.removeEventListener('pointerup', up);
                  };
                  window.addEventListener('pointermove', move);
                  window.addEventListener('pointerup', up);
                }}
                onChange={(nr) => write(reactionsOf(host).map((x) => (x.id === r.id ? nr : x)))}
                onRemove={() => (write(reactionsOf(host).filter((x) => x.id !== r.id)), setLinkSel([]), protoUI.focus(null))}
                onClose={() => (setLinkSel([]), protoUI.focus(null))}
              />
            </div>
          );
        })()}

      {/* size pill */}
      {selBox && !st.editingText && (
        <Pill x={sx(selBox.x + selBox.w / 2)} y={sy(selBox.y + selBox.h) + 14} color={tint(single ?? undefined)}>
          {sizeText(single, selBox)}
          {sizeHint && <span className="ml-1.5 opacity-90">· {sizeHint}</span>}
        </Pill>
      )}
      </div>

      {[...(page.guides ?? []).filter((g) => g.id !== guideDrag?.id), ...(guideDrag?.id ? [{ id: guideDrag.id, axis: guideDrag.axis, v: guideDrag.v }] : [])].map((g) => {
        const pos = g.axis === 'x' ? sx(g.v) : sy(g.v);
        return (
          <div
            key={g.id}
            data-overlay-ui
            data-guide-axis={g.axis}
            className="absolute"
            style={g.axis === 'x' ? { left: pos - 3, top: 0, width: 7, height: '100%', cursor: 'ew-resize' } : { top: pos - 3, left: 0, height: 7, width: '100%', cursor: 'ns-resize' }}
            onPointerDown={(e) => tool === 'MOVE' && startGuide(e, g.axis, g.id)}
          >
            <div className="pointer-events-none absolute bg-[#F24822]" style={g.axis === 'x' ? { left: 3, top: 0, width: 1, height: '100%' } : { top: 3, left: 0, height: 1, width: '100%' }} />
          </div>
        );
      })}
      {guideDrag && (
        <Pill x={guideDrag.axis === 'x' ? sx(guideDrag.v) : 60} y={guideDrag.axis === 'y' ? sy(guideDrag.v) : 34} color="#F24822">
          {Math.round(guideDrag.v)}
        </Pill>
      )}
      <GridChip ctx={ctx} narrow={size.w < 980} />
      {view.rulers && <Rulers st={st} size={size} sel={selBox} onStart={(axis, e) => startGuide(e, axis, null)} />}

      {/* hints */}
      {tool === 'PEN' && <Hint>Click to add points, drag for curves. Click the first point to close · Enter or Esc to finish</Hint>}
      {tool === 'PENCIL' && <Hint>Draw freely · Esc to stop</Hint>}
      {tool === 'COMMENT' && !draftComment && <Hint>Click anywhere to leave a comment · ⇧C shows or hides comments</Hint>}
      {alt && !selBox && <Hint>Select a layer, then hold ⌥ and hover to measure</Hint>}
    </div>
  );

  /** Drag a guide out of a ruler (or move an existing one); dropping it back on a ruler removes it. */
  function startGuide(e: React.PointerEvent, axis: 'x' | 'y', existing: string | null) {
    e.stopPropagation();
    e.preventDefault();
    const box = ref.current!.getBoundingClientRect();
    const id = existing ?? uid();
    const at = (ev: PointerEvent | React.PointerEvent) => {
      const c = st.camRef.current;
      const raw = axis === 'x' ? (ev.clientX - box.left - c.x) / c.zoom : (ev.clientY - box.top - c.y) / c.zoom;
      return Math.round(raw);
    };
    // the guide follows the pointer as an overlay only; the document changes once, on release
    // (writing it on every move re-rendered every layer on the page and made the canvas feel stuck)
    let last = at(e);
    setGuideDrag({ axis, v: last, id });
    const move = (ev: PointerEvent) => {
      last = at(ev);
      setGuideDrag({ axis, v: last, id });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setGuideDrag(null);
      const overRuler = axis === 'x' ? ev.clientY - box.top < 20 || ev.clientX - box.left < 20 : ev.clientX - box.left < 20 || ev.clientY - box.top < 20;
      const outside = ev.clientX < box.left || ev.clientY < box.top || ev.clientX > box.right || ev.clientY > box.bottom;
      const remove = overRuler || outside;
      if (remove && !existing) return; // pulled out and dropped back on the ruler: nothing to record
      st.edit((d) => {
        const pg = d.page(st.pageRef.current)!;
        const rest = (pg.guides ?? []).filter((g) => g.id !== id);
        pg.guides = remove ? rest : [...rest, { id, axis, v: last }];
      });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function labelDown(e: React.PointerEvent, id: string) {
    if (e.button !== 0 || space || tool === 'HAND') return;
    e.stopPropagation();
    // the first press hands the pointer to the canvas (so the frame can be dragged), which means the tag
    // never sees a dblclick event — spot the second press here instead
    const now = Date.now();
    const last = lastLabelPress.current;
    lastLabelPress.current = { id, t: now };
    if (last && last.id === id && now - last.t < 400) {
      lastLabelPress.current = null;
      // stop the browser's own mousedown from moving focus to the page, which would close the box at once
      e.preventDefault();
      setLabelRename(id);
      return;
    }
    ref.current!.setPointerCapture(e.pointerId);
    const p = toPage(e.clientX, e.clientY);
    const sel = st.selRef.current;
    let next = sel;
    if (e.shiftKey) next = sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id];
    else if (!sel.includes(id)) next = [id];
    st.setSelection(next);
    drag.current = { kind: 'move', sx: e.clientX, sy: e.clientY, px: p.x, py: p.y, ids: topmost(st.docRef.current, next), started: false, alt: e.altKey };
  }
}

function sizeText(n: BNode | null, b: Box): string {
  const r = (v: number) => (Math.round(v * 100) / 100).toString();
  if (!n) return `${r(b.w)} × ${r(b.h)}`;
  if (n.type === 'LINE' || n.type === 'ARROW') return `${r(n.w)}`;
  const tag = (s: string) => (s === 'HUG' ? ' Hug' : s === 'FILL' ? ' Fill' : '');
  return `${r(n.w)}${tag(n.sizeH)} × ${r(n.h)}${tag(n.sizeV)}`;
}

function measureLines(a: Box, b: Box) {
  // a = the selection, b = what it's measured against. Overlapping boxes (inside, around, or
  // sticking out past an edge) measure edge to edge; separate boxes measure the gap between them.
  const out: { x1: number; y1: number; x2: number; y2: number; v: number }[] = [];
  const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
  const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
  const cy = overlapY ? (Math.max(a.y, b.y) + Math.min(a.y + a.h, b.y + b.h)) / 2 : a.y + a.h / 2;
  const cx = overlapX ? (Math.max(a.x, b.x) + Math.min(a.x + a.w, b.x + b.w)) / 2 : a.x + a.w / 2;
  const h = (x1: number, x2: number) => out.push({ x1: Math.min(x1, x2), y1: cy, x2: Math.max(x1, x2), y2: cy, v: Math.abs(x2 - x1) });
  const v = (y1: number, y2: number) => out.push({ x1: cx, y1: Math.min(y1, y2), x2: cx, y2: Math.max(y1, y2), v: Math.abs(y2 - y1) });
  if (overlapX && overlapY) {
    // a negative value means the selection sticks out past that edge of the frame
    const n0 = out.length;
    h(b.x, a.x);
    if (a.x < b.x && out[n0]) out[n0].v = -out[n0].v;
    const n1 = out.length;
    h(a.x + a.w, b.x + b.w);
    if (a.x + a.w > b.x + b.w && out[n1]) out[n1].v = -out[n1].v;
    const n2 = out.length;
    v(b.y, a.y);
    if (a.y < b.y && out[n2]) out[n2].v = -out[n2].v;
    const n3 = out.length;
    v(a.y + a.h, b.y + b.h);
    if (a.y + a.h > b.y + b.h && out[n3]) out[n3].v = -out[n3].v;
  } else {
    if (!overlapX) h(b.x >= a.x + a.w ? a.x + a.w : b.x + b.w, b.x >= a.x + a.w ? b.x : a.x);
    if (!overlapY) v(b.y >= a.y + a.h ? a.y + a.h : b.y + b.h, b.y >= a.y + a.h ? b.y : a.y);
  }
  return out.filter((m) => Math.abs(m.v) > 0.01);
}

type Side = 'l' | 'r' | 't' | 'b';
/** One connection on the canvas: a navigation (by its index path) of a reaction on a hotspot, and where it goes. */
type Link = { host: string; rid: string; path: number[]; dst: string };
const sameLink = (a: Link, b: Link) => a.host === b.host && a.rid === b.rid && a.path.join('.') === b.path.join('.');
/** Every connection drawn on a page. */
function allLinks(doc: BoardDoc, pageId: string): Link[] {
  return hotspots(doc, pageId).flatMap((h) => reactionsOf(h).flatMap((r) => navigations(r).filter(({ act }) => doc.nodes[act.destination!] && pageOfNode(doc, act.destination!) === pageId).map(({ act, path }) => ({ host: h.id, rid: r.id, path, dst: act.destination! }))));
}
/** A box's edge midpoint. */
function edgePt(b: Box, s: Side): [number, number] {
  return s === 'l' ? [b.x, b.y + b.h / 2] : s === 'r' ? [b.x + b.w, b.y + b.h / 2] : s === 't' ? [b.x + b.w / 2, b.y] : [b.x + b.w / 2, b.y + b.h];
}
/** The edge of `b` nearest a page point. */
function nearestSide(b: Box, p: { x: number; y: number }): Side {
  const sides: Side[] = ['l', 'r', 't', 'b'];
  return sides.map((s) => ({ s, d: Math.hypot(edgePt(b, s)[0] - p.x, edgePt(b, s)[1] - p.y) })).sort((a, c) => a.d - c.d)[0].s;
}
/** The pair of edges a connection runs between: the ones facing each other along the longer axis. */
function facing(a: Box, b: Box): [Side, Side] {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ['r', 'l'] : ['l', 'r'];
  return dy >= 0 ? ['b', 't'] : ['t', 'b'];
}
/** A cubic between two edge points, leaving and arriving at right angles to their edges (Figma's noodle). */
function curve(x1: number, y1: number, s1: Side, x2: number, y2: number, s2: Side): string {
  const out = (s: Side, k: number): [number, number] => (s === 'l' ? [-k, 0] : s === 'r' ? [k, 0] : s === 't' ? [0, -k] : [0, k]);
  const k = Math.max(40, Math.hypot(x2 - x1, y2 - y1) / 2.2);
  const [ox, oy] = out(s1, k);
  const [ix, iy] = out(s2, k);
  return `M${x1},${y1} C${x1 + ox},${y1 + oy} ${x2 + ix},${y2 + iy} ${x2},${y2}`;
}
/** An arrowhead pointing into the edge it lands on. */
function arrowhead(x: number, y: number, s: Side): string {
  const [dx, dy] = s === 'l' ? [1, 0] : s === 'r' ? [-1, 0] : s === 't' ? [0, 1] : [0, -1];
  const bx = x - dx * 9;
  const by = y - dy * 9;
  return `${x},${y} ${bx - dy * 5},${by + dx * 5} ${bx + dy * 5},${by - dx * 5}`;
}

/** The top-level frame a layer lives in (among the page's screens). */
function screenOf(doc: BoardDoc, id: string, screens: string[]): string | null {
  for (let c = doc.nodes[id]; c; c = doc.nodes[c.parent]) if (screens.includes(c.id)) return c.id;
  return null;
}
/** The topmost of `screens` under a page point. */
function screenAt(doc: BoardDoc, screens: string[], p: { x: number; y: number }): string | null {
  return (
    [...screens].reverse().find((s) => {
      const b = absBox(doc, s);
      return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    }) ?? null
  );
}
/** Layers in other screens with the same name at the same place in the hierarchy — Smart animate's matching rule. */
function matchesOf(doc: BoardDoc, id: string, screens: string[]): string[] {
  const path: string[] = [];
  let own: string | null = null;
  for (let c = doc.nodes[id]; c; c = doc.nodes[c.parent]) {
    if (screens.includes(c.id)) {
      own = c.id;
      break;
    }
    path.unshift(c.name);
  }
  if (!own || !path.length) return [];
  const out: string[] = [];
  for (const s of screens) {
    if (s === own) continue;
    let cur: BNode | undefined = doc.nodes[s];
    for (const nm of path) {
      cur = cur?.children.map((i) => doc.nodes[i]).find((x) => x && x.name === nm);
      if (!cur) break;
    }
    if (cur) out.push(cur.id);
  }
  return out;
}

function Pill({ x, y, color, children }: { x: number; y: number; color: string; children: ReactNode }) {
  return (
    <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[3px] px-1.5 py-[3px] text-[10.5px] font-medium leading-none text-white tabular-nums" style={{ left: x, top: y, background: color }}>
      {children}
    </div>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-md bg-[#2c2c2c] px-3 py-1.5 text-[12px] text-white shadow-lg">{children}</div>;
}

function PenPreview({ pen, sx, sy }: { pen: { pts: PenPt[]; cursor: [number, number] | null }; sx: (x: number) => number; sy: (y: number) => number }) {
  const pts = pen.pts;
  let d = `M${sx(pts[0].x)} ${sy(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    d += ` C${sx(a.x + a.hx)} ${sy(a.y + a.hy)} ${sx(b.x - b.hx)} ${sy(b.y - b.hy)} ${sx(b.x)} ${sy(b.y)}`;
  }
  const last = pts[pts.length - 1];
  return (
    <g>
      <path d={d} fill="none" stroke="#000" strokeWidth={1} />
      {pen.cursor && <line x1={sx(last.x)} y1={sy(last.y)} x2={sx(pen.cursor[0])} y2={sy(pen.cursor[1])} stroke={BLUE} strokeWidth={1} />}
      {pts.map((p, i) => (
        <g key={i}>
          {(p.hx || p.hy) && (
            <>
              <line x1={sx(p.x - p.hx)} y1={sy(p.y - p.hy)} x2={sx(p.x + p.hx)} y2={sy(p.y + p.hy)} stroke={BLUE} />
              <circle cx={sx(p.x + p.hx)} cy={sy(p.y + p.hy)} r={3} fill="#fff" stroke={BLUE} />
              <circle cx={sx(p.x - p.hx)} cy={sy(p.y - p.hy)} r={3} fill="#fff" stroke={BLUE} />
            </>
          )}
          <rect x={sx(p.x) - 3.5} y={sy(p.y) - 3.5} width={7} height={7} fill={i === 0 ? BLUE : '#fff'} stroke={BLUE} />
        </g>
      ))}
    </g>
  );
}

function Handles({
  single,
  selBox,
  sx,
  sy,
  zoom,
  onResize,
  onLineEnd,
  onRotate,
  ctx,
}: {
  single: BNode | null;
  selBox: Box;
  sx: (x: number) => number;
  sy: (y: number) => number;
  zoom: number;
  onResize: (h: Handle, e: React.PointerEvent) => void;
  onLineEnd: (end: 0 | 1, e: React.PointerEvent) => void;
  onRotate: (e: React.PointerEvent) => void;
  ctx: EditorCtx;
}) {
  const doc = ctx.store.doc;
  const color = tint(single ?? undefined);
  if (single && (single.type === 'LINE' || single.type === 'ARROW')) {
    const ends = lineEnds(doc, single.id);
    return (
      <>
        {ends.map(([x, y], i) => (
          <div key={i} data-overlay-ui className="absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border bg-white" style={{ left: sx(x), top: sy(y), borderColor: color, cursor: 'move' }} onPointerDown={(e) => onLineEnd(i as 0 | 1, e)} />
        ))}
      </>
    );
  }
  // corners in screen space (rotated for a single rotated layer)
  let pts: [number, number][];
  let rot = 0;
  if (single) {
    pts = corners(doc, single.id).map(([x, y]) => [sx(x), sy(y)]);
    rot = single.rotation;
  } else
    pts = [
      [sx(selBox.x), sy(selBox.y)],
      [sx(selBox.x + selBox.w), sy(selBox.y)],
      [sx(selBox.x + selBox.w), sy(selBox.y + selBox.h)],
      [sx(selBox.x), sy(selBox.y + selBox.h)],
    ];
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const [tl, tr, br, bl] = pts;
  const w = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]);
  const h = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]);
  const small = w < 24 || h < 24;
  const edges: { h: Handle; c: [number, number]; len: number; vertical: boolean }[] = [
    { h: 'n', c: mid(tl, tr), len: w, vertical: false },
    { h: 's', c: mid(bl, br), len: w, vertical: false },
    { h: 'w', c: mid(tl, bl), len: h, vertical: true },
    { h: 'e', c: mid(tr, br), len: h, vertical: true },
  ];
  const cornerH: { h: Handle; c: [number, number] }[] = [
    { h: 'nw', c: tl },
    { h: 'ne', c: tr },
    { h: 'se', c: br },
    { h: 'sw', c: bl },
  ];
  void zoom;
  return (
    <>
      {/* rotate zones sit just outside the corners */}
      {cornerH.map(({ h: hh, c }) => (
        <div key={`r${hh}`} data-overlay-ui className="absolute size-[22px] -translate-x-1/2 -translate-y-1/2" style={{ left: c[0] + (hh.includes('e') ? 8 : -8), top: c[1] + (hh.includes('s') ? 8 : -8), cursor: 'alias' }} onPointerDown={onRotate} />
      ))}
      {edges.map(({ h: hh, c, len, vertical }) => (
        <div
          key={hh}
          data-overlay-ui
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: c[0], top: c[1], width: vertical ? 8 : Math.max(0, len - 12), height: vertical ? Math.max(0, len - 12) : 8, transform: `translate(-50%, -50%) rotate(${rot}deg)`, cursor: rotatedCursor(hh, rot) }}
          onPointerDown={(e) => onResize(hh, e)}
        />
      ))}
      {cornerH.map(({ h: hh, c }) =>
        small && (hh === 'nw' || hh === 'sw') && single?.type === 'TEXT' ? null : (
          <div
            key={hh}
            data-overlay-ui
            className="absolute size-[8px] border bg-white"
            style={{ left: c[0], top: c[1], borderColor: color, transform: `translate(-50%, -50%) rotate(${rot}deg)`, cursor: rotatedCursor(hh, rot) }}
            onPointerDown={(e) => onResize(hh, e)}
          />
        ),
      )}
    </>
  );
}

function InlineRename({ n, ctx, done }: { n: BNode; ctx: EditorCtx; done: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.select();
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <input
      ref={ref}
      autoFocus
      defaultValue={n.name}
      className="w-[160px] rounded-sm border border-[#0D99FF] bg-white px-1 text-[11px] text-black outline-none"
      onFocus={(e) => e.currentTarget.select()}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
        if (e.key === 'Escape') done();
      }}
      onBlur={(e) => {
        const v = e.currentTarget.value.trim();
        if (v && v !== n.name) ctx.store.edit((d) => setProps(d, n.id, { name: v }));
        done();
      }}
    />
  );
}

/* ---------- images ---------- */

export async function fileToDataUrl(f: File, max = 2000): Promise<{ src: string; w: number; h: number }> {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    const k = Math.min(1, max / Math.max(w, h));
    w = Math.round(w * k);
    h = Math.round(h * k);
    if (f.type === 'image/svg+xml' || f.type === 'image/gif') {
      const src = await new Promise<string>((ok) => {
        const r = new FileReader();
        r.onload = () => ok(String(r.result));
        r.readAsDataURL(f);
      });
      return { src, w, h };
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    const src = c.toDataURL(f.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9);
    return { src, w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function placeImages(ctx: EditorCtx, files: File[], at?: { x: number; y: number }) {
  // SVG files become editable vectors, not a picture of them
  const svgs = files.filter((f) => f.type === 'image/svg+xml' || /\.svg$/i.test(f.name));
  for (const f of svgs) placeSvg(ctx, await f.text(), f.name.replace(/\.svg$/i, ''), at);
  files = files.filter((f) => !svgs.includes(f));
  if (!files.length) return;
  const st = ctx.store;
  const cam = st.camRef.current;
  const vp = ctx.viewport();
  const center = at ?? { x: (vp.w / 2 - cam.x) / cam.zoom, y: (vp.h / 2 - cam.y) / cam.zoom };
  const loaded = await Promise.all(files.map((f) => fileToDataUrl(f).then((r) => ({ ...r, name: f.name.replace(/\.[^.]+$/, '') }))));
  const d0 = st.docRef.current;
  const parent = containerAt(d0, st.pageRef.current, center.x, center.y, new Set());
  const pa = d0.nodes[parent] ? absPos(d0, parent) : { x: 0, y: 0 };
  const ids = st.edit((d) => {
    let x = center.x;
    return loaded.map((img) => {
      const k = Math.min(1, 800 / Math.max(img.w, img.h));
      const w = Math.round(img.w * k);
      const h = Math.round(img.h * k);
      const n = makeNode('RECTANGLE', parent, { x: x - pa.x - (loaded.length === 1 ? w / 2 : 0), y: center.y - pa.y - h / 2, w, h }, { name: img.name });
      n.fills = [{ ...solid('#FFFFFF'), type: 'IMAGE', src: img.src, fit: 'FILL' }];
      d.add(n);
      x += w + 20;
      return n.id;
    });
  });
  st.setSelection(ids);
}

/** Paste or drop an SVG: one frame the size of the artwork, one editable VECTOR per shape. */
export function placeSvg(ctx: EditorCtx, text: string, name = 'Illustration', at?: { x: number; y: number }): number {
  const st = ctx.store;
  let art: ImportedSvg;
  try {
    art = parseSvg(text, name);
  } catch {
    ctx.toast('That SVG could not be read');
    return 0;
  }
  if (!art.shapes.length) {
    ctx.toast('No shapes in that SVG');
    return 0;
  }
  const cam = st.camRef.current;
  const vp = ctx.viewport();
  const center = at ?? { x: (vp.w / 2 - cam.x) / cam.zoom, y: (vp.h / 2 - cam.y) / cam.zoom };
  const d0 = st.docRef.current;
  const parent = containerAt(d0, st.pageRef.current, center.x, center.y, new Set());
  const pa = d0.nodes[parent] ? absPos(d0, parent) : { x: 0, y: 0 };
  const w = Math.round(art.w * 100) / 100;
  const h = Math.round(art.h * 100) / 100;
  const id = st.edit((d) => {
    const frame = makeNode('FRAME', parent, { x: Math.round(center.x - pa.x - w / 2), y: Math.round(center.y - pa.y - h / 2), w, h }, { name: art.name.slice(0, 60) || nextName(d.doc, 'Illustration') });
    frame.fills = [];
    frame.clip = false;
    d.add(frame);
    for (const sh of art.shapes) {
      const b = shapeBox(sh.segs);
      const n = makeNode('VECTOR', frame.id, { x: b.x, y: b.y, w: b.w, h: b.h }, { name: sh.name.slice(0, 60), path: b.path, viewBox: [b.w, b.h], fills: sh.fills, strokes: sh.strokes, strokeWeight: sh.strokeWeight || 1, opacity: sh.opacity });
      if (sh.fillRule) n.fillRule = sh.fillRule;
      d.add(n);
    }
    return frame.id;
  });
  st.setSelection([id]);
  const skipped = art.skipped.length ? ` · ${art.skipped.length} text/image element${art.skipped.length > 1 ? 's' : ''} left out` : '';
  ctx.toast(`Pasted SVG · ${art.shapes.length} vector layer${art.shapes.length > 1 ? 's' : ''}${skipped}`);
  return art.shapes.length;
}

/* shortcut label lookup for menus */
export const shortcutFor = (id: string) => {
  const a = ACTIONS.find((x) => x.id === id);
  return a?.keys?.[0] ? keyLabel(a.keys[0]) : '';
};
export { runAction, isContainer };

/* ---------- view extras: outlines, guides, rulers, comments ---------- */

/** the screen-space overlay boxes take no presses themselves; their children do, unless they opt out (zero specificity, so classes win) */
const PAN_OV_CSS = `:where([data-pan-ov]) > * { pointer-events: auto; }`;
const OUTLINE_CSS = `[data-board-canvas] [data-node]{background:none!important;box-shadow:inset 0 0 0 1px #000!important;filter:none!important;opacity:1!important}
[data-board-canvas] [data-node] svg *{fill:none!important;stroke:#000!important;stroke-width:1px!important}
[data-board-canvas] [data-node] span{color:#000}`;

function pageOfNode(doc: BoardDoc, id: string): string {
  let cur = doc.nodes[id];
  while (cur && doc.nodes[cur.parent]) cur = doc.nodes[cur.parent];
  return cur?.parent;
}

function GridTracks({ doc, cam }: { doc: BoardDoc; cam: { x: number; y: number; zoom: number } }) {
  const g = useGridUI();
  const n = g ? doc.nodes[g.node] : undefined;
  const geo = n ? gridGeometry.get(n.id) : undefined;
  if (!g || !n || n.layout !== 'GRID' || !geo) return null;
  const at = absPos(doc, n.id);
  const z = cam.zoom;
  const box = (x: number, y: number, w: number, h: number, on: boolean, key: string) => (
    <div key={key} style={{ position: 'absolute', left: (at.x + x) * z + cam.x, top: (at.y + y) * z + cam.y, width: w * z, height: h * z, border: `1px ${on ? 'solid' : 'dashed'} ${on ? '#0D99FF' : 'rgba(13,153,255,0.45)'}`, background: on ? 'rgba(13,153,255,0.12)' : undefined }} />
  );
  const [pt, , pb] = n.pad;
  const [, pr, , pl] = n.pad;
  const out: ReactNode[] = [];
  geo.x.forEach((x, i) => out.push(box(x, pt, geo.w[i], n.h - pt - pb, g.track?.axis === 'col' && g.track.i === i, `c${i}`)));
  geo.y.forEach((y, i) => out.push(box(pl, y, n.w - pl - pr, geo.h[i], g.track?.axis === 'row' && g.track.i === i, `r${i}`)));
  return <div data-grid-tracks className="pointer-events-none absolute inset-0">{out}</div>;
}

function GuideView({ n, at, zoom }: { n: BNode; at: { x: number; y: number }; zoom: number }) {
  const out: ReactNode[] = [];
  for (const g of n.guides ?? []) {
    if (!g.visible) continue;
    const color = g.color;
    if (g.type === 'GRID') {
      const size = Math.max(1, g.size);
      out.push(
        <div
          key={g.id}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: g.opacity,
            backgroundImage: `linear-gradient(to right, ${color} ${1 / zoom}px, transparent ${1 / zoom}px), linear-gradient(to bottom, ${color} ${1 / zoom}px, transparent ${1 / zoom}px)`,
            backgroundSize: `${size}px ${size}px`,
          }}
        />,
      );
      continue;
    }
    const cols = g.type === 'COLUMNS';
    const total = cols ? n.w : n.h;
    const count = Math.max(1, g.count);
    // Figma's guide Type: Stretch fills between the margins; Left / Right / Center keep a fixed track width
    const align = g.align ?? 'STRETCH';
    const track = align === 'STRETCH' ? (total - g.margin * 2 - g.gutter * (count - 1)) / count : Math.max(0, g.width ?? 0);
    const span = track * count + g.gutter * (count - 1);
    const first = align === 'STRETCH' || align === 'MIN' ? g.margin : align === 'MAX' ? total - g.margin - span : (total - span) / 2;
    for (let i = 0; i < count; i++) {
      const start = first + i * (track + g.gutter);
      out.push(
        <div
          key={`${g.id}-${i}`}
          style={{ position: 'absolute', background: color, opacity: g.opacity, ...(cols ? { left: start, top: 0, width: Math.max(0, track), height: n.h } : { top: start, left: 0, height: Math.max(0, track), width: n.w }) }}
        />,
      );
    }
  }
  return <div style={{ position: 'absolute', left: at.x, top: at.y, width: n.w, height: n.h, overflow: 'hidden', transform: n.rotation ? `rotate(${n.rotation}deg)` : undefined }}>{out}</div>;
}

function Rulers({ st, size, sel, onStart }: { st: EditorCtx['store']; size: { w: number; h: number }; sel: Box | null; onStart: (axis: 'x' | 'y', e: React.PointerEvent) => void }) {
  // its own subscription: rulers follow every frame of a pan without redrawing the canvas
  const cam = useCamera(st);
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  const step = steps.find((s) => s * cam.zoom >= 60) ?? 10000;
  const ticks = (len: number, off: number) => {
    const out: number[] = [];
    const start = Math.floor(-off / cam.zoom / step) * step;
    for (let v = start; v * cam.zoom + off < len; v += step) out.push(v);
    return out;
  };
  const R = 20;
  return (
    <>
      <svg data-overlay-ui className="absolute left-0 top-0" width={size.w} height={R} style={{ background: '#2C2C2C', cursor: 'ns-resize' }} onPointerDown={(e) => onStart('y', e)}>
        <title>Drag down to add a guide</title>
        {sel && <rect x={sel.x * cam.zoom + cam.x} y={0} width={sel.w * cam.zoom} height={R} fill="rgba(13,153,255,0.3)" />}
        {ticks(size.w, cam.x).map((v) => (
          <g key={v}>
            <line x1={v * cam.zoom + cam.x} x2={v * cam.zoom + cam.x} y1={R - 6} y2={R} stroke="#777" />
            <text x={v * cam.zoom + cam.x + 3} y={11} fill="#999" fontSize={9}>
              {v}
            </text>
          </g>
        ))}
      </svg>
      <svg data-overlay-ui className="absolute left-0 top-0" width={R} height={size.h} style={{ background: '#2C2C2C', cursor: 'ew-resize' }} onPointerDown={(e) => onStart('x', e)}>
        <title>Drag right to add a guide</title>
        {sel && <rect y={sel.y * cam.zoom + cam.y} x={0} height={sel.h * cam.zoom} width={R} fill="rgba(13,153,255,0.3)" />}
        {ticks(size.h, cam.y).map((v) => (
          <g key={v}>
            <line y1={v * cam.zoom + cam.y} y2={v * cam.zoom + cam.y} x1={R - 6} x2={R} stroke="#777" />
            <text x={11} y={v * cam.zoom + cam.y + 3} fill="#999" fontSize={9} transform={`rotate(-90 11 ${v * cam.zoom + cam.y + 3})`}>
              {v}
            </text>
          </g>
        ))}
      </svg>
      <div className="pointer-events-none absolute left-0 top-0 size-5 bg-[#2C2C2C]" />
    </>
  );
}

function CommentPin({ n, x, y, active, onClick }: { n: number; x: number; y: number; active: boolean; onClick: () => void }) {
  return (
    <button
      data-overlay-ui
      className="absolute grid size-8 place-items-center rounded-full rounded-bl-none border-2 border-white text-[12px] font-semibold text-white shadow-lg"
      style={{ left: x, top: y - 32, background: active ? '#0D99FF' : '#1E1E1E' }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      title="Open comment"
    >
      {n}
    </button>
  );
}

function CommentComposer({ x, y, close, post }: { x: number; y: number; close: () => void; post: (t: string) => void }) {
  const [t, setT] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  // focus after the click that opened it has finished, or the canvas takes focus back
  useEffect(() => {
    const id = requestAnimationFrame(() => box.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div data-overlay-ui className="absolute z-30 w-[280px] rounded-xl bg-white p-2 shadow-2xl ring-1 ring-black/10" style={{ left: x + 10, top: y - 10 }} onPointerDown={(e) => e.stopPropagation()}>
      <textarea
        ref={box}
        autoFocus
        rows={2}
        className="w-full resize-none rounded-md p-2 text-[13px] text-black outline-none"
        placeholder="Add a comment"
        value={t}
        onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') close();
          if (e.key === 'Enter' && !e.shiftKey && t.trim()) (e.preventDefault(), post(t.trim()));
        }}
      />
      <div className="flex justify-end">
        <button className="h-7 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium text-white disabled:opacity-40" disabled={!t.trim()} onClick={() => post(t.trim())}>
          Post
        </button>
      </div>
    </div>
  );
}

function CommentThread({ ctx, id, x, y, close }: { ctx: EditorCtx; id: string; x: number; y: number; close: () => void }) {
  const st = ctx.store;
  const cm = st.doc.comments!.find((c) => c.id === id)!;
  const [t, setT] = useState('');
  const update = (fn: (c: NonNullable<BoardDoc['comments']>[number]) => typeof c) => st.edit((d) => (d.doc.comments = d.doc.comments!.map((c) => (c.id === id ? fn(c) : c))));
  const c = cm;
  const all = [{ text: cm.text, author: cm.author, at: cm.at }, ...(cm.replies ?? [])];
  return (
    <div data-overlay-ui className="absolute z-30 w-[300px] rounded-xl bg-white text-black shadow-2xl ring-1 ring-black/10" style={{ left: x + 14, top: y - 34 }} onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-2 border-b border-black/10 px-3 py-2 text-[12px] font-semibold">
        Comment
        <button className="ml-auto rounded px-2 py-1 text-[11.5px] font-medium text-[#0D99FF] hover:bg-black/5" onClick={() => (update((x) => ({ ...x, resolved: true })), close())}>
          Resolve
        </button>
        <button className="rounded px-2 py-1 text-[11.5px] text-black/50 hover:bg-black/5" onClick={() => (st.edit((d) => (d.doc.comments = d.doc.comments!.filter((x) => x.id !== id))), close())}>
          Delete
        </button>
      </div>
      <div className="max-h-[260px] overflow-y-auto px-3 py-2">
        {all.map((m, i) => (
          <div key={i} className="py-1.5">
            <div className="text-[11.5px] font-semibold">
              {m.author} <span className="font-normal text-black/40">{new Date(m.at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="whitespace-pre-wrap text-[13px]">{m.text}</div>
          </div>
        ))}
      </div>
      <div className="border-t border-black/10 p-2">
        <input
          className="h-8 w-full rounded-md bg-black/5 px-2 text-[12.5px] outline-none"
          placeholder="Reply"
          value={t}
          onChange={(e) => setT(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape') close();
            if (e.key === 'Enter' && t.trim()) {
              update((x) => ({ ...x, replies: [...(x.replies ?? []), { text: t.trim(), author: 'You', at: new Date().toISOString() }] }));
              setT('');
            }
          }}
        />
      </div>
      {void c}
    </div>
  );
}

/** A live distance while dragging: green when it's on the grid or a spacing you already use, amber when not. */
function GapMarkView({ m, sx, sy }: { m: GapMark; sx: (x: number) => number; sy: (y: number) => number }) {
  const color = m.good ? '#14AE5C' : '#F59E0B';
  const x1 = sx(m.x1);
  const y1 = sy(m.y1);
  const x2 = sx(m.x2);
  const y2 = sy(m.y2);
  const label = `${Math.round(m.v * 100) / 100}${m.used > 1 ? ` · ×${m.used}` : ''}`;
  return (
    <>
      <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={1} height={1}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1} strokeDasharray={m.good ? undefined : '3 2'} />
        <line x1={x1 - (y1 === y2 ? 0 : 3)} y1={y1 - (y1 === y2 ? 3 : 0)} x2={x1 + (y1 === y2 ? 0 : 3)} y2={y1 + (y1 === y2 ? 3 : 0)} stroke={color} />
        <line x1={x2 - (y1 === y2 ? 0 : 3)} y1={y2 - (y1 === y2 ? 3 : 0)} x2={x2 + (y1 === y2 ? 0 : 3)} y2={y2 + (y1 === y2 ? 3 : 0)} stroke={color} />
      </svg>
      {Math.hypot(x2 - x1, y2 - y1) > 14 && (
        <Pill x={(x1 + x2) / 2} y={(y1 + y2) / 2} color={color}>
          {label}
        </Pill>
      )}
    </>
  );
}

/** Bottom-left: which spacing grid is active, and whether things snap to it. Click to switch. */
function GridChip({ ctx, narrow }: { ctx: EditorCtx; narrow?: boolean }) {
  const st = ctx.store;
  const g = gridOf(st.doc);
  return (
    <div data-overlay-ui className={`absolute left-4 z-10 flex h-8 items-center overflow-hidden rounded-lg bg-[#2C2C2C] text-[11px] text-white shadow-lg ring-1 ring-black/30 ${narrow ? 'bottom-[76px]' : 'bottom-4'}`} onPointerDown={(e) => e.stopPropagation()}>
      <button className="h-full px-2.5 hover:bg-[#383838]" title="Switch between a 4px and 8px grid" onClick={() => st.edit((d) => (d.doc.grid = { ...g, base: g.base === 4 ? 8 : 4 }))}>
        {g.base}px grid
      </button>
      <span className="h-4 w-px bg-[#444]" />
      <button className="h-full px-2.5 hover:bg-[#383838]" title={`Snap to grid and used spacing (${keyLabel('mod+shift+Quote')})`} onClick={() => runAction(ctx, 'view.gridSnap')} style={{ color: g.snap ? '#7BE0A6' : '#9a9a9a' }}>
        Snap {g.snap ? 'on' : 'off'}
      </button>
    </div>
  );
}

/* ---------- auto layout handles (Figma's on-canvas padding & gap controls) ---------- */

type Spot = { kind: 'pad'; side: 0 | 1 | 2 | 3 } | { kind: 'gap'; i: number };
const PAD_TINT = 'repeating-linear-gradient(-45deg, rgba(13,153,255,0.35) 0 1.5px, transparent 1.5px 6px)';
const GAP_TINT = 'repeating-linear-gradient(-45deg, rgba(242,78,155,0.4) 0 1.5px, transparent 1.5px 6px)';

function AutoLayoutHandles({ ctx, n, sx, sy, zoom, altDown }: { ctx: EditorCtx; n: BNode; sx: (x: number) => number; sy: (y: number) => number; zoom: number; altDown: boolean }) {
  const st = ctx.store;
  const doc = st.doc;
  const [hot, setHot] = useState<Spot | null>(null);
  const [drag, setDrag] = useState<Spot | null>(null);
  const [edit, setEdit] = useState<{ spot: Spot; x: number; y: number; both: boolean } | null>(null);
  const p = absPos(doc, n.id);
  const [pt, pr, pb, pl] = n.pad;
  const hz = n.layout !== 'V';
  const flow = n.children.map((c) => doc.nodes[c]).filter((c) => c && c.visible && !c.absolute);
  const { base, snap } = gridOf(doc);

  /* page-space rectangles for each padding strip and each gap */
  const padRect = (side: 0 | 1 | 2 | 3): Box =>
    side === 0 ? { x: p.x, y: p.y, w: n.w, h: pt } : side === 1 ? { x: p.x + n.w - pr, y: p.y, w: pr, h: n.h } : side === 2 ? { x: p.x, y: p.y + n.h - pb, w: n.w, h: pb } : { x: p.x, y: p.y, w: pl, h: n.h };
  const gaps: Box[] = [];
  if (n.mainAlign !== 'SPACE_BETWEEN' && n.layout !== 'GRID' && !n.wrap)
    for (let i = 0; i < flow.length - 1; i++) {
      const a = absBox(doc, flow[i].id);
      const b = absBox(doc, flow[i + 1].id);
      gaps.push(hz ? { x: a.x + a.w, y: p.y + pt, w: Math.max(0, b.x - a.x - a.w), h: n.h - pt - pb } : { x: p.x + pl, y: a.y + a.h, w: n.w - pl - pr, h: Math.max(0, b.y - a.y - a.h) });
    }
  const rectOf = (s: Spot) => (s.kind === 'pad' ? padRect(s.side) : gaps[s.i]);
  const valueOf = (s: Spot) => (s.kind === 'pad' ? n.pad[s.side] : n.gap);
  const vertical = (s: Spot) => (s.kind === 'pad' ? s.side === 1 || s.side === 3 : hz);

  // where each handle bar sits: the middle of its strip, nudged in when the strip is thin
  const handleAt = (s: Spot) => {
    const r = rectOf(s);
    const minIn = 6 / zoom;
    if (s.kind === 'pad') {
      if (s.side === 3) return { x: p.x + Math.max(minIn, pl / 2), y: p.y + n.h / 2 };
      if (s.side === 1) return { x: p.x + n.w - Math.max(minIn, pr / 2), y: p.y + n.h / 2 };
      if (s.side === 0) return { x: p.x + n.w / 2, y: p.y + Math.max(minIn, pt / 2) };
      return { x: p.x + n.w / 2, y: p.y + n.h - Math.max(minIn, pb / 2) };
    }
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  };

  const apply = (s: Spot, v: number, both: boolean, all: boolean, live: boolean) => {
    const val = Math.max(0, Math.round(v * 100) / 100);
    const fn = (d: import('./doc').Draft) => {
      const cur = d.get(n.id)!;
      if (s.kind === 'gap') return setProps(d, n.id, { gap: val });
      const pad = [...cur.pad] as BNode['pad'];
      if (all) pad.fill(val);
      else {
        pad[s.side] = val;
        if (both) pad[(s.side + 2) % 4] = val;
      }
      setProps(d, n.id, { pad });
    };
    if (live) st.live(fn);
    else st.edit(fn);
  };

  const start = (e: React.PointerEvent, s: Spot) => {
    e.stopPropagation();
    e.preventDefault();
    const sx0 = e.clientX;
    const sy0 = e.clientY;
    const v0 = valueOf(s);
    let moved = false;
    setDrag(s);
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx0) / zoom;
      const dy = (ev.clientY - sy0) / zoom;
      if (!moved && Math.hypot(ev.clientX - sx0, ev.clientY - sy0) < 3) return;
      if (!moved) {
        moved = true;
        st.begin();
      }
      // dragging into the frame grows padding; for a gap, dragging along the flow grows it
      let delta = 0;
      if (s.kind === 'pad') delta = s.side === 3 ? dx : s.side === 1 ? -dx : s.side === 0 ? dy : -dy;
      else delta = hz ? dx : dy;
      let v = Math.max(0, v0 + delta);
      if (snap && !(ev.metaKey || ev.ctrlKey)) v = Math.round(v / base) * base;
      apply(s, v, ev.altKey, ev.altKey && ev.shiftKey, true);
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setDrag(null);
      if (moved) st.end(true);
      else {
        // a click opens the number box right at the handle
        const h = handleAt(s);
        setEdit({ spot: s, x: sx(h.x), y: sy(h.y), both: ev.altKey });
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const spots: Spot[] = [...([0, 1, 2, 3] as const).map((side) => ({ kind: 'pad', side }) as Spot), ...gaps.map((_, i) => ({ kind: 'gap', i }) as Spot)];
  const same = (a: Spot | null, b: Spot) => !!a && a.kind === b.kind && (a.kind === 'pad' ? a.side === (b as { side: number }).side : a.i === (b as { i: number }).i);
  const shown = drag ?? hot;
  const showAll = false && altDown;

  return (
    <>
      {/* striped areas: the one under the pointer, or every padding & gap while ⌥ is held */}
      {spots
        .filter((s) => (showAll ? true : same(shown, s)))
        .map((s, k) => {
          const r = rectOf(s);
          if (!r || r.w <= 0 || r.h <= 0) return null;
          // the hovered padding of a pair (Alt shows both sides), all of them with ⌥⇧
          return <div key={`t${k}`} className="pointer-events-none absolute" style={{ left: sx(r.x), top: sy(r.y), width: r.w * zoom, height: r.h * zoom, background: s.kind === 'pad' ? PAD_TINT : GAP_TINT }} />;
        })}
      {spots.map((s, k) => {
        const h = handleAt(s);
        if (s.kind === 'gap' && !gaps[s.i]) return null;
        const v = vertical(s);
        const active = same(shown, s);
        const color = s.kind === 'pad' ? BLUE : '#F24E9B';
        return (
          <div
            key={`h${k}`}
            data-overlay-ui
            className="absolute grid place-items-center"
            style={{ left: sx(h.x) - (v ? 5 : 10), top: sy(h.y) - (v ? 10 : 5), width: v ? 10 : 20, height: v ? 20 : 10, cursor: v ? 'ew-resize' : 'ns-resize', zIndex: 3 }}
            onPointerEnter={() => setHot(s)}
            onPointerLeave={() => setHot((x) => (same(x, s) ? null : x))}
            onPointerDown={(e) => start(e, s)}
            title={s.kind === 'pad' ? `${['Top', 'Right', 'Bottom', 'Left'][s.side]} padding — drag, or click to type (⌥ = both sides, ⌥⇧ = all)` : 'Gap between items — drag, or click to type'}
          >
            <span className="block rounded-full" style={{ width: v ? 2 : 10, height: v ? 10 : 2, background: color, boxShadow: '0 0 0 1px #fff', opacity: active ? 1 : 0.85 }} />
          </div>
        );
      })}
      {shown && !edit && (() => {
        const h = handleAt(shown);
        const v = vertical(shown);
        return (
          <Pill x={sx(h.x) + (v ? 18 : 0)} y={sy(h.y) + (v ? 0 : 16)} color={shown.kind === 'pad' ? BLUE : '#F24E9B'}>
            {Math.round(valueOf(shown) * 100) / 100}
          </Pill>
        );
      })()}
      {edit && (
        <SpacingInput
          x={edit.x}
          y={edit.y}
          value={valueOf(edit.spot)}
          label={edit.spot.kind === 'pad' ? `${['Top', 'Right', 'Bottom', 'Left'][edit.spot.side]} padding${edit.both ? ' (both sides)' : ''}` : 'Gap'}
          kind={edit.spot.kind}
          done={(v, alt) => {
            if (v !== null) apply(edit.spot, v, edit.both || alt, false, false);
            setEdit(null);
          }}
        />
      )}
    </>
  );
}

/** The little number box Figma shows when you click a padding or gap handle. */
function SpacingInput({ x, y, value, label, kind, done }: { x: number; y: number; value: number; label: string; kind: 'pad' | 'gap'; done: (v: number | null, alt: boolean) => void }) {
  const [t, setT] = useState(String(Math.round(value * 100) / 100));
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.select();
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const commit = (alt = false) => {
    const v = evalNumber(t);
    done(v === null ? null : v, alt);
  };
  return (
    <div data-overlay-ui className="absolute z-30 flex h-10 items-center gap-2 rounded-lg bg-[#2C2C2C] px-2.5 text-white shadow-xl ring-1 ring-black/40" style={{ left: x - 140, top: y - 52 }} onPointerDown={(e) => e.stopPropagation()} title={label}>
      <span className="text-[#b3b3b3]">{kind === 'pad' ? <PanelLeft size={15} /> : <Columns3 size={15} />}</span>
      <input
        ref={ref}
        className="w-[64px] bg-transparent text-[13px] outline-none"
        value={t}
        onChange={(e) => setT(e.target.value)}
        onBlur={() => commit()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') commit(e.altKey);
          if (e.key === 'Escape') done(null, false);
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const v = (evalNumber(t) ?? value) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1);
            setT(String(Math.max(0, v)));
          }
        }}
      />
    </div>
  );
}

/** The page's layers. Memoised: a camera move only changes the transform on the wrapper, so it never re-renders the layer tree. */
const PageLayer = memo(function PageLayer({ ids, doc, editing, onTextChange, onTextDone }: { ids: string[]; doc: BoardDoc; editing: string | null; onTextChange: (id: string, text: string) => void; onTextDone: () => void }) {
  return (
    <>
      {ids.map((id) => (
        <NodeView key={id} id={id} doc={doc} editing={editing} onTextChange={onTextChange} onTextDone={onTextDone} />
      ))}
    </>
  );
});

/** All comment pins of a page, positioned for one zoom level. Memoised so a pan never re-renders them. */
const CommentLayer = memo(function CommentLayer({ comments, zoom, open, onToggle }: { comments: NonNullable<BoardDoc['comments']>; zoom: number; open: string | null; onToggle: (id: string) => void }) {
  return (
    <>
      {comments.map((cm, i) => (
        <span key={cm.id} className="pointer-events-auto">
          <CommentPin n={i + 1} x={cm.x * zoom} y={cm.y * zoom} active={open === cm.id} onClick={() => onToggle(cm.id)} />
        </span>
      ))}
    </>
  );
});
