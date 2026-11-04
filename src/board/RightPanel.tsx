import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowRight,
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Component,
  Diamond,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlipVertical2,
  FoldVertical,
  Italic,
  LayoutGrid,
  Minus,
  Play,
  RotateCw,
  SquareRoundCorner,
  Strikethrough,
  Underline,
  WrapText,
  Image as ImageIcon,
  Columns3,
  Rows3,
  Link as LinkIcon,
  Blend,
  ChevronDown,
  Code2,
  Droplet,
  Grid2x2,
  LayoutPanelLeft,
  Link2,
  Unlink2,
  Scan,
  Shapes,
  Shrink,
  StretchHorizontal,
  StretchVertical,
  Unlink,
  Hexagon,
  ArrowRightToLine,
  RectangleHorizontal,
} from 'lucide-react';
import { ACTIONS, fitBox, keyLabel, runAction, type EditorCtx } from './actions';
import { absBox, addAutoLayout, ancestors, childrenOf, inAutoLayout, makeNode, setProps, solid, uid, variantProps, type Draft } from './doc';
import { FRAME_PRESETS } from './presets';
import { DATASETS, guessDataset } from './content';
import { ToolsSection } from './Tools';
import { EffectPicker, TextStylePicker } from './SystemPanel';
import { BindNum, ModeTags, SelectionColors, StringVar, VarPill, VisibilityVar, bindVar, paintVarPicker } from './Bind';
import { VariablePicker } from './VarPicker';
import { fits } from './vars';
import { BARS, ISSUE_TITLE, UNIT, fit, gridOf, lint, onGrid, sizeStats, spacingStats, uniqueAmong, type Issue, type IssueKind } from './spacing';
import { download, exportNode } from './exporter';
import { fileToDataUrl } from './Canvas';
import { AddBtn, C, HexField, IconBtn, NumField, RemoveBtn, Section, Seg, SegBtn, Select, Sub, Swatch, TextField } from './ui';
import { isFrameish, type Align, type BNode, type Effect, type LayoutGuide, type Paint, type Sizing } from './types';

export const FONTS = ['Inter', 'Roboto', 'DM Sans', 'Space Grotesk', 'JetBrains Mono', 'Poppins', 'Playfair Display', 'IBM Plex Sans', 'Georgia', 'Helvetica', 'Arial', 'Times New Roman', 'system-ui'];
const WEIGHTS = [
  { value: 100, label: 'Thin' },
  { value: 200, label: 'Extra Light' },
  { value: 300, label: 'Light' },
  { value: 400, label: 'Regular' },
  { value: 500, label: 'Medium' },
  { value: 600, label: 'Semi Bold' },
  { value: 700, label: 'Bold' },
  { value: 800, label: 'Extra Bold' },
  { value: 900, label: 'Black' },
];

const TYPE_LABEL: Record<string, string> = {
  FRAME: 'Frame',
  SECTION: 'Section',
  GROUP: 'Group',
  COMPONENT: 'Component',
  COMPONENT_SET: 'Component set',
  INSTANCE: 'Instance',
  RECTANGLE: 'Rectangle',
  ELLIPSE: 'Ellipse',
  POLYGON: 'Polygon',
  STAR: 'Star',
  LINE: 'Line',
  ARROW: 'Arrow',
  VECTOR: 'Vector',
  TEXT: 'Text',
  IMAGE: 'Image',
};

/** The value once it has stopped changing for `ms`: whole-board checks wait until a drag or typing pauses. */
function useSettled<T>(value: T, ms = 400): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function RightPanel({ ctx, onPresent }: { ctx: EditorCtx; onPresent: () => void }) {
  const st = ctx.store;
  const [tab, setTab] = useState<'design' | 'prototype' | 'check'>('design');
  const settled = useSettled(st.doc);
  const issues = useMemo(() => lint(settled, st.pageId), [settled, st.pageId]);
  const zoom = Math.round(st.camera.zoom * 100);
  return (
    <aside className="flex w-[264px] shrink-0 flex-col border-l text-white" style={{ background: C.panel, borderColor: C.line }} onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3" style={{ borderColor: C.line }}>
        <span className="grid size-7 place-items-center rounded-full bg-[#0D99FF] text-[12px] font-semibold">K</span>
        <div className="ml-auto flex items-center gap-1">
          <IconBtn title="Present (⌥⌘↵)" onClick={onPresent}>
            <Play size={15} />
          </IconBtn>
          <button className="h-7 rounded-[5px] bg-[#0D99FF] px-3 text-[11px] font-medium" onClick={() => runAction(ctx, 'view.save')}>
            {st.saveState === 'saving' ? 'Saving…' : st.saveState === 'local' ? 'Saved locally' : st.saveState === 'dirty' ? 'Save' : 'Saved'}
          </button>
        </div>
      </div>
      <div className="flex h-10 shrink-0 items-center gap-1 border-b px-2" style={{ borderColor: C.line }}>
        {(['design', 'prototype', 'check'] as const).map((t) => (
          <button key={t} className="flex h-7 items-center rounded-[5px] px-1.5 text-[11px] font-medium capitalize" style={{ background: tab === t ? '#383838' : undefined, color: tab === t ? '#fff' : C.sub }} onClick={() => setTab(t)}>
            {t}
            {t === 'check' && issues.length > 0 && <span className="ml-1 rounded-full bg-[#F59E0B] px-1.5 text-[10px] font-semibold text-black">{issues.length}</span>}
          </button>
        ))}
        <ZoomMenu ctx={ctx} zoom={zoom} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{tab === 'design' ? <DesignTab ctx={ctx} /> : tab === 'check' ? <CheckTab ctx={ctx} issues={issues} /> : <PrototypeTab ctx={ctx} />}</div>
    </aside>
  );
}

function ZoomMenu({ ctx, zoom }: { ctx: EditorCtx; zoom: number }) {
  const [open, setOpen] = useState(false);
  const items: [string, string][] = [
    ['view.zoomIn', 'Zoom in'],
    ['view.zoomOut', 'Zoom out'],
    ['view.zoomFit', 'Zoom to fit'],
    ['view.zoom100', 'Zoom to 100%'],
    ['view.zoomSel', 'Zoom to selection'],
  ];
  return (
    <div className="relative ml-auto">
      <button className="h-7 whitespace-nowrap rounded-[5px] px-1.5 text-[11px] text-[#e6e6e6] hover:bg-[#3a3a3a]" onClick={() => setOpen((o) => !o)}>
        {zoom}% ▾
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-50 w-[200px] rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40">
            {items.map(([id, label]) => (
              <MenuRow key={id} id={id} label={label} ctx={ctx} close={() => setOpen(false)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function MenuRow({ id, label, ctx, close }: { id: string; label: string; ctx: EditorCtx; close: () => void }) {
  return (
    <button
      className="flex h-7 w-full items-center px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
      onClick={() => {
        close();
        runAction(ctx, id);
      }}
    >
      {label}
      <ShortcutText id={id} />
    </button>
  );
}

export function ShortcutText({ id }: { id: string }) {
  const a = ACTIONS.find((x) => x.id === id);
  if (!a?.keys?.[0]) return null;
  return <span className="ml-auto pl-4 text-[11px] text-[#9a9a9a]">{keyLabel(a.keys[0])}</span>;
}

/* ---------- design tab ---------- */

function useApply(ctx: EditorCtx, ids: string[]) {
  const st = ctx.store;
  const open = useRef(false);
  const live = (fn: (d: Draft, n: BNode) => void) => {
    if (!open.current) {
      st.begin();
      open.current = true;
    }
    st.live((d) => ids.forEach((id) => d.get(id) && fn(d, d.get(id)!)));
  };
  const commit = () => {
    if (open.current) {
      st.end(true);
      open.current = false;
    }
  };
  const now = (fn: (d: Draft, n: BNode) => void) => st.edit((d) => ids.forEach((id) => d.get(id) && fn(d, d.get(id)!)));
  const set = (patch: Partial<BNode> | ((n: BNode) => Partial<BNode>)) => now((d, n) => setProps(d, n.id, typeof patch === 'function' ? patch(n) : patch));
  const setLive = (patch: Partial<BNode> | ((n: BNode) => Partial<BNode>)) => live((d, n) => setProps(d, n.id, typeof patch === 'function' ? patch(n) : patch));
  return { live, commit, now, set, setLive };
}

function DesignTab({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const doc = st.doc;
  const nodes = st.selection.map((i) => doc.nodes[i]).filter(Boolean);
  const ap = useApply(ctx, st.selection);
  if (st.tool === 'FRAME') return <FramePresets ctx={ctx} />;
  if (!nodes.length) return <PageDesign ctx={ctx} />;
  const n = nodes[0];
  const same = <K extends keyof BNode>(k: K) => nodes.every((x) => JSON.stringify(x[k]) === JSON.stringify(n[k]));
  const allText = nodes.every((x) => x.type === 'TEXT');
  const frame = nodes.length === 1 && isFrameish(n) && n.type !== 'COMPONENT_SET' ? n : null;
  const parentAL = nodes.every((x) => inAutoLayout(doc, x));
  const inAnyAL = nodes.some((x) => {
    const p = doc.nodes[x.parent];
    return !!p && isFrameish(p) && p.layout !== 'NONE';
  });
  const radiusOK = nodes.every((x) => ['RECTANGLE', 'FRAME', 'COMPONENT', 'INSTANCE', 'COMPONENT_SET', 'IMAGE', 'POLYGON', 'STAR'].includes(x.type));
  const line = n.type === 'LINE' || n.type === 'ARROW';
  const lbl = (id: string) => {
    const a = ACTIONS.find((x) => x.id === id)!;
    return `${a.label}${a.keys?.[0] ? ` (${keyLabel(a.keys[0])})` : ''}`;
  };
  const alignBtn = (id: string, Icon: typeof AlignLeft) => (
    <SegBtn key={id} title={lbl(id)} onClick={() => runAction(ctx, id)} disabled={parentAL}>
      <Icon size={14} />
    </SegBtn>
  );

  return (
    <div>
      <Header ctx={ctx} nodes={nodes} />

      <Section title="Position">
        <Sub>Alignment</Sub>
        <div className="grid grid-cols-2 gap-2">
          <Seg>
            {alignBtn('arr.alignLeft', AlignStartVertical)}
            {alignBtn('arr.alignHC', AlignCenterVertical)}
            {alignBtn('arr.alignRight', AlignEndVertical)}
          </Seg>
          <Seg>
            {alignBtn('arr.alignTop', AlignStartHorizontal)}
            {alignBtn('arr.alignVC', AlignCenterHorizontal)}
            {alignBtn('arr.alignBottom', AlignEndHorizontal)}
          </Seg>
        </div>
        <Sub>Position</Sub>
        <div className="grid grid-cols-2 gap-2">
          <NumField label="X" value={n.x} mixed={!same('x')} disabled={parentAL} onChange={(v) => ap.setLive({ x: v })} onCommit={ap.commit} />
          <NumField label="Y" value={n.y} mixed={!same('y')} disabled={parentAL} onChange={(v) => ap.setLive({ y: v })} onCommit={ap.commit} />
        </div>
        <Sub>Rotation</Sub>
        <div className="grid grid-cols-2 gap-2">
          <NumField label="∟" title="Rotation" value={n.rotation} mixed={!same('rotation')} suffix="°" onChange={(v) => ap.setLive({ rotation: ((((v + 180) % 360) + 360) % 360) - 180 })} onCommit={ap.commit} />
          <Seg>
            <SegBtn title="Rotate 90°" onClick={() => runAction(ctx, 'lay.rotate90')}>
              <RotateCw size={14} />
            </SegBtn>
            <SegBtn title={lbl('arr.flipH')} onClick={() => runAction(ctx, 'arr.flipH')} active={n.flipX}>
              <FlipHorizontal2 size={14} />
            </SegBtn>
            <SegBtn title={lbl('arr.flipV')} onClick={() => runAction(ctx, 'arr.flipV')} active={n.flipY}>
              <FlipVertical2 size={14} />
            </SegBtn>
          </Seg>
        </div>
        {inAnyAL && (
          <label className="flex items-center gap-2 text-[11px] text-[#e6e6e6]">
            <input type="checkbox" checked={!!n.absolute} onChange={(e) => ap.set({ absolute: e.target.checked })} /> Ignore auto layout
          </label>
        )}
      </Section>

      <Section
        title="Layout"
        actions={
          frame ? (
            <>
              <IconBtn title={lbl('lay.fit')} onClick={() => runAction(ctx, 'lay.fit')}>
                <Shrink size={14} />
              </IconBtn>
              <IconBtn title={frame.layout === 'NONE' ? lbl('lay.auto') : lbl('lay.remove')} onClick={() => runAction(ctx, frame.layout === 'NONE' ? 'lay.auto' : 'lay.remove')} active={frame.layout !== 'NONE'}>
                <LayoutPanelLeft size={14} />
              </IconBtn>
            </>
          ) : undefined
        }
      >
        {frame && <FlowControls ctx={ctx} n={frame} />}
        <Sub>Dimensions</Sub>
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
          <SizeField ctx={ctx} nodes={nodes} axis="w" />
          {!line ? <SizeField ctx={ctx} nodes={nodes} axis="h" /> : <span />}
          <IconBtn title="Constrain proportions" active={!!n.lockRatio} onClick={() => ap.set((x) => ({ lockRatio: !x.lockRatio }))}>
            {n.lockRatio ? <Link2 size={14} /> : <Unlink2 size={14} />}
          </IconBtn>
        </div>
        {nodes.length === 1 && (n.type === 'POLYGON' || n.type === 'STAR') && (
          <div className="grid grid-cols-2 gap-2">
            <NumField label="#" title="Count" value={n.points ?? 3} min={3} max={60} onChange={(v) => ap.setLive({ points: Math.round(v) })} onCommit={ap.commit} />
            {n.type === 'STAR' && <NumField label="%" title="Ratio" value={Math.round((n.innerRadius ?? 0.38) * 100)} min={1} max={100} onChange={(v) => ap.setLive({ innerRadius: v / 100 })} onCommit={ap.commit} />}
          </div>
        )}
        {frame && frame.layout !== 'NONE' && <AutoLayoutControls ctx={ctx} n={frame} />}
        {nodes.some(isFrameish) && (
          <label className="flex items-center gap-2 text-[11px] text-[#e6e6e6]">
            <input type="checkbox" checked={n.clip} onChange={(e) => ap.set({ clip: e.target.checked })} /> Clip content
          </label>
        )}
      </Section>

      <Section
        title="Appearance"
        actions={
          <>
            <IconBtn title={lbl('lay.hide')} onClick={() => runAction(ctx, 'lay.hide')}>
              {n.visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </IconBtn>
            <BlendMenu value={n.blend ?? 'normal'} onChange={(v) => ap.set({ blend: v === 'normal' ? undefined : v })} />
          </>
        }
      >
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
          <Sub>Opacity</Sub>
          <Sub>{radiusOK ? 'Corner radius' : ''}</Sub>
          <span />
          <BindNum ctx={ctx} nodes={nodes} k="opacity" label={<Blend size={11} />} title="Opacity" value={Math.round(n.opacity * 100)} mixed={!same('opacity')} min={0} max={100} suffix="%" onChange={(v) => ap.setLive({ opacity: v / 100 })} onCommit={ap.commit} />
          {radiusOK ? (
            <BindNum ctx={ctx} nodes={nodes} k="radius" label={<SquareRoundCorner size={11} />} title="Corner radius" value={n.radius} mixed={!same('radius') || !!n.radii} min={0} onChange={(v) => ap.setLive({ radius: v, radii: undefined })} onCommit={ap.commit} />
          ) : (
            <span />
          )}
          {radiusOK && nodes.length === 1 ? (
            <IconBtn title="Individual corners" active={!!n.radii} onClick={() => ap.set((x) => ({ radii: x.radii ? undefined : [x.radius, x.radius, x.radius, x.radius] }))}>
              <Scan size={14} />
            </IconBtn>
          ) : (
            <span />
          )}
        </div>
        {radiusOK && nodes.length === 1 && n.radii && <Corners ctx={ctx} n={n} />}
        <VisibilityVar ctx={ctx} nodes={nodes} />
        <ModeTags ctx={ctx} target={{ kind: 'nodes', ids: nodes.map((x) => x.id) }} />
      </Section>

      {allText && <TextSection ctx={ctx} nodes={nodes} />}
      <ContentSection ctx={ctx} nodes={nodes} />

      {!line && n.type !== 'GROUP' && <Paints ctx={ctx} nodes={nodes} kind="fills" title="Fill" />}
      {n.type !== 'GROUP' && n.type !== 'SECTION' && <Paints ctx={ctx} nodes={nodes} kind="strokes" title="Stroke" />}
      {n.type !== 'SECTION' && <Effects ctx={ctx} nodes={nodes} />}
      <SelectionColors ctx={ctx} ids={nodes.map((x) => x.id)} />
      {frame && <ToolsSection ctx={ctx} n={frame} />}
      {frame && <FitSection ctx={ctx} n={frame} />}
      {frame && <GuidesSection ctx={ctx} n={frame} />}
      <ExportSection ctx={ctx} nodes={nodes} />
    </div>
  );
}

const BLENDS = ['normal', 'darken', 'multiply', 'color-burn', 'lighten', 'screen', 'color-dodge', 'overlay', 'soft-light', 'hard-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity'];
function BlendMenu({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <IconBtn title="Blend mode" active={value !== 'normal'} onClick={() => setOpen((o) => !o)}>
        <Droplet size={14} />
      </IconBtn>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-50 max-h-[320px] w-[160px] overflow-y-auto rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40">
            {BLENDS.map((b) => (
              <button
                key={b}
                className="flex h-7 w-full items-center gap-2 px-3 text-left text-[12px] capitalize text-white hover:bg-[#0D99FF]"
                onClick={() => {
                  setOpen(false);
                  onChange(b);
                }}
              >
                <span className="w-3">{b === value ? '✓' : ''}</span>
                {b.replace('-', ' ')}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** UI3 "Flow": freeform, vertical, horizontal, grid. */
function FlowControls({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const ap = useApply(ctx, [n.id]);
  const setFlow = (flow: 'NONE' | 'V' | 'H' | 'GRID') => {
    if (flow === n.layout) return;
    if (n.layout === 'NONE' && flow !== 'NONE') {
      // turning it on: Figma's ⇧A guesses gap & padding from the layout, then we pick the direction
      ctx.store.edit((d) => {
        addAutoLayout(d, [n.id]);
        setProps(d, n.id, { layout: flow, ...(flow === 'GRID' ? { gridCols: Math.max(1, Math.min(n.children.length, 2)), rowGap: d.get(n.id)!.gap } : {}) });
      });
      return;
    }
    if (flow === 'NONE') return runAction(ctx, 'lay.remove');
    ap.set({ layout: flow, wrap: false, ...(flow === 'GRID' && !n.gridCols ? { gridCols: 2, rowGap: n.gap } : {}) });
  };
  return (
    <>
      <Sub right={n.layout === 'H' ? (
        <label className="flex items-center gap-1 text-[11px] text-[#e6e6e6]">
          <input type="checkbox" checked={!!n.wrap} onChange={(e) => ap.set({ wrap: e.target.checked })} /> Wrap
        </label>
      ) : undefined}>Flow</Sub>
      <Seg>
        <SegBtn title="Freeform" active={n.layout === 'NONE'} onClick={() => setFlow('NONE')}>
          <Shapes size={14} />
        </SegBtn>
        <SegBtn title="Vertical layout" active={n.layout === 'V'} onClick={() => setFlow('V')}>
          <ArrowDown size={14} />
        </SegBtn>
        <SegBtn title="Horizontal layout" active={n.layout === 'H'} onClick={() => setFlow('H')}>
          <ArrowRight size={14} />
        </SegBtn>
        <SegBtn title="Grid" active={n.layout === 'GRID'} onClick={() => setFlow('GRID')}>
          <Grid2x2 size={14} />
        </SegBtn>
      </Seg>
    </>
  );
}

function TypeMenu({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button className="flex items-center gap-1 rounded px-1 py-0.5 hover:bg-[#3a3a3a]" onClick={() => setOpen((o) => !o)}>
        {TYPE_LABEL[n.type]} <ChevronDown size={12} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-7 z-50 w-[150px] rounded-lg bg-[#1E1E1E] py-1.5 text-[12px] font-normal shadow-2xl ring-1 ring-black/40">
            {(['FRAME', 'GROUP'] as const).map((t) => (
              <button
                key={t}
                className="flex h-7 w-full items-center gap-2 px-3 text-left text-white hover:bg-[#0D99FF]"
                onClick={() => {
                  setOpen(false);
                  if (t !== n.type) runAction(ctx, t === 'GROUP' ? 'arr.toGroup' : 'arr.toFrame');
                }}
              >
                <span className="w-3">{t === n.type ? '✓' : ''}</span>
                {TYPE_LABEL[t]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Where a style popover opens: beside the right panel, at the pointer's height. */
const anchorOf = () => {
  const e = window.event as MouseEvent | undefined;
  return { x: window.innerWidth - 270, y: e?.clientY ?? 200 };
};

const SmallBtn = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => (
  <button className="h-7 rounded-[5px] border px-2 text-[11px] text-white hover:bg-[#3a3a3a]" style={{ borderColor: C.line }} onClick={onClick}>
    {children}
  </button>
);

function SizeField({ ctx, nodes, axis }: { ctx: EditorCtx; nodes: BNode[]; axis: 'w' | 'h' }) {
  const ap = useApply(ctx, nodes.map((n) => n.id));
  const [menu, setMenu] = useState(false);
  const n = nodes[0];
  const key = axis === 'w' ? 'sizeH' : 'sizeV';
  const sizing = n[key];
  const same = nodes.every((x) => x[axis] === n[axis]);
  const doc = ctx.store.doc;
  const canHug = nodes.every((x) => x.type === 'TEXT' || (isFrameish(x) && x.layout !== 'NONE'));
  const canFill = nodes.every((x) => inAutoLayout(doc, x));
  const opts: { value: Sizing; label: string }[] = [{ value: 'FIXED', label: `Fixed ${axis === 'w' ? 'width' : 'height'}` }];
  if (canHug) opts.push({ value: 'HUG', label: n.type === 'TEXT' ? (axis === 'w' ? 'Auto width' : 'Auto height') : 'Hug contents' });
  if (canFill) opts.push({ value: 'FILL', label: 'Fill container' });
  const tag = sizing === 'HUG' ? 'Hug' : sizing === 'FILL' ? 'Fill' : '';
  return (
    <div className="relative min-w-0">
      <BindNum
        ctx={ctx}
        nodes={nodes}
        k={axis}
        label={axis.toUpperCase()}
        value={n[axis]}
        mixed={!same}
        min={axis === 'w' && (n.type === 'LINE' || n.type === 'ARROW') ? 0 : 0.01}
        onChange={(v) =>
          ap.setLive((x) => {
            const patch: Partial<BNode> = { [axis]: v };
            if (x[key] !== 'FIXED') (patch as Record<string, unknown>)[key] = 'FIXED';
            if (x.type === 'TEXT' && axis === 'w' && x.sizeV !== 'FIXED') patch.sizeV = 'HUG';
            // constrain proportions keeps the other side in step
            if (x.lockRatio && x[axis] > 0) {
              const k = v / x[axis];
              if (axis === 'w') patch.h = x.h * k;
              else patch.w = x.w * k;
            }
            return patch;
          })
        }
        onCommit={ap.commit}
        extraRight={
          opts.length > 1 ? (
            <button type="button" className="flex shrink-0 items-center gap-0.5 rounded text-[10.5px] text-[#9a9a9a] hover:text-white" onClick={(e) => (e.preventDefault(), setMenu((m) => !m))} title={`Resizing: ${tag || 'Fixed'}`}>
              {tag}
              <ChevronDown size={10} />
            </button>
          ) : undefined
        }
      />
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
          <div className="absolute left-0 top-8 z-50 w-[170px] rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40">
            {opts.map((o) => (
              <button
                key={o.value}
                className="flex h-7 w-full items-center gap-2 px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
                onClick={() => {
                  setMenu(false);
                  ap.set((x) => {
                    const patch: Partial<BNode> = { [key]: o.value };
                    if (x.type === 'TEXT' && o.value === 'HUG' && axis === 'w') patch.sizeV = 'HUG';
                    if (x.type === 'TEXT' && o.value === 'FIXED' && axis === 'h') patch.sizeV = 'FIXED';
                    return patch;
                  });
                }}
              >
                <span className="w-3">{o.value === sizing ? '✓' : ''}</span>
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function AutoLayoutControls({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const ap = useApply(ctx, [n.id]);
  const [split, setSplit] = useState(n.pad[0] !== n.pad[2] || n.pad[1] !== n.pad[3]);
  const hz = n.layout === 'H';
  const grid = n.layout === 'GRID';
  const cells: [Exclude<Align, 'SPACE_BETWEEN'>, Exclude<Align, 'SPACE_BETWEEN'>][] = [];
  // rows are top/center/bottom, columns are left/center/right — mapped onto main/cross per direction
  for (const v of ['MIN', 'CENTER', 'MAX'] as const) for (const h of ['MIN', 'CENTER', 'MAX'] as const) cells.push([h, v]);
  const between = n.mainAlign === 'SPACE_BETWEEN';
  return (
    <>
      <div className="grid grid-cols-[76px_1fr] gap-2">
        <div>
          <Sub>Alignment</Sub>
          <div className="mt-2 grid size-[76px] grid-cols-3 grid-rows-3 rounded-[5px] bg-[#383838] p-1">
            {cells.map(([h, v], i) => {
              const main = grid ? h : hz ? h : v;
              const cross = grid ? v : hz ? v : h;
              const on = (between ? (hz ? h : v) === 'MIN' || true : n.mainAlign === main) && n.crossAlign === cross && (!between || (hz ? h === 'CENTER' : v === 'CENTER'));
              return (
                <button
                  key={i}
                  className="grid place-items-center rounded-sm hover:bg-[#4a4a4a]"
                  title={`${v.toLowerCase()} ${h.toLowerCase()}`.replace('min', v === 'MIN' ? 'top' : 'left').replace('max', 'bottom')}
                  onClick={() => ap.set({ mainAlign: between ? 'SPACE_BETWEEN' : main, crossAlign: cross })}
                >
                  <span className="block rounded-[1px]" style={{ width: on ? (hz ? 3 : 10) : 2, height: on ? (hz ? 10 : 3) : 2, background: on ? C.blue : '#8c8c8c' }} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {grid ? (
            <>
              <Sub>Grid</Sub>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <NumField label="C" title="Columns" value={n.gridCols ?? 2} min={1} max={48} onChange={(v) => ap.setLive({ gridCols: Math.round(v) })} onCommit={ap.commit} />
                <NumField label="R" title="Rows (minimum)" value={n.gridRows ?? 1} min={1} max={48} onChange={(v) => ap.setLive({ gridRows: Math.round(v) })} onCommit={ap.commit} />
                <BindNum ctx={ctx} nodes={[n]} k="gap" label="↔" title="Column gap" value={n.gap} onChange={(v) => ap.setLive({ gap: v })} onCommit={ap.commit} />
                <BindNum ctx={ctx} nodes={[n]} k="rowGap" label="↕" title="Row gap" value={n.rowGap ?? n.gap} onChange={(v) => ap.setLive({ rowGap: v })} onCommit={ap.commit} />
              </div>
            </>
          ) : (
            <>
              <Sub
                right={
                  <button className="text-[10.5px] text-[#9a9a9a] hover:text-white" title="Space between" onClick={() => ap.set({ mainAlign: between ? 'MIN' : 'SPACE_BETWEEN' })}>
                    {between ? 'Auto ✓' : 'Auto'}
                  </button>
                }
              >
                Gap
              </Sub>
              <div className="mt-1">
                {between ? (
                  <div className="flex h-7 items-center rounded-[5px] bg-[#383838] px-2 text-[11px] text-[#b3b3b3]">Auto</div>
                ) : (
                  <BindNum ctx={ctx} nodes={[n]} k="gap" label={hz ? <Columns3 size={11} /> : <Rows3 size={11} />} title="Gap between items" value={n.gap} min={-1000} onChange={(v) => ap.setLive({ gap: v })} onCommit={ap.commit} />
                )}
              </div>
              {n.wrap && <BindNum ctx={ctx} nodes={[n]} k="rowGap" label="↕" title="Row gap" value={n.rowGap ?? n.gap} onChange={(v) => ap.setLive({ rowGap: v })} onCommit={ap.commit} />}
            </>
          )}
        </div>
      </div>
      <UsedSpacing ctx={ctx} label="Gap" onPick={(v) => ap.set({ gap: v, ...(n.mainAlign === 'SPACE_BETWEEN' ? { mainAlign: 'MIN' as const } : {}) })} />
      <Sub
        right={
          <IconBtn title="Individual padding" active={split} onClick={() => setSplit((x) => !x)}>
            <Scan size={13} />
          </IconBtn>
        }
      >
        Padding
      </Sub>
      {split ? (
        <div className="grid grid-cols-4 gap-1">
          {(['T', 'R', 'B', 'L'] as const).map((s, i) => (
            <BindNum key={s} ctx={ctx} nodes={[n]} k={(['padT', 'padR', 'padB', 'padL'] as const)[i]} label={s} value={n.pad[i]} min={0} onChange={(v) => ap.setLive((x) => ({ pad: x.pad.map((p, j) => (j === i ? v : p)) as BNode['pad'] }))} onCommit={ap.commit} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <BindNum ctx={ctx} nodes={[n]} k="padL" also={['padR']} label={<StretchHorizontal size={11} />} title="Horizontal padding" value={n.pad[1]} min={0} onChange={(v) => ap.setLive((x) => ({ pad: [x.pad[0], v, x.pad[2], v] }))} onCommit={ap.commit} />
          <BindNum ctx={ctx} nodes={[n]} k="padT" also={['padB']} label={<StretchVertical size={11} />} title="Vertical padding" value={n.pad[0]} min={0} onChange={(v) => ap.setLive((x) => ({ pad: [v, x.pad[1], v, x.pad[3]] }))} onCommit={ap.commit} />
        </div>
      )}
      <UsedSpacing ctx={ctx} label="Padding" onPick={(v) => ap.set({ pad: [v, v, v, v] })} />
    </>
  );
}

function Corners({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const ap = useApply(ctx, [n.id]);
  const r = n.radii ?? [n.radius, n.radius, n.radius, n.radius];
  return (
    <div className="grid grid-cols-4 gap-1">
      {(['↖', '↗', '↘', '↙'] as const).map((s, i) => (
        <NumField key={s} label={s} value={r[i]} min={0} onChange={(v) => ap.setLive({ radii: r.map((x, j) => (j === i ? v : x)) as BNode['radii'] })} onCommit={ap.commit} />
      ))}
    </div>
  );
}

/** Layout guide (UI3's name for layout grids): columns, rows or a square grid. */
function GuidesSection({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const ap = useApply(ctx, [n.id]);
  const [open, setOpen] = useState<string | null>(null);
  const guides = n.guides ?? [];
  const addGuide = () => ap.set((x) => ({ guides: [...(x.guides ?? []), { id: uid(), type: 'COLUMNS', visible: true, count: 12, gutter: 20, margin: 20, size: 10, color: '#FF0000', opacity: 0.1 }] }));
  const upd = (id: string, patch: Partial<LayoutGuide>, live = false) => (live ? ap.setLive : ap.set)((x) => ({ guides: (x.guides ?? []).map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  return (
    <Section
      title="Layout guide"
      onAdd={guides.length ? undefined : addGuide}
      actions={<AddBtn title="Add layout guide" onClick={addGuide} />}
    >
      {guides.map((g) => (
        <div key={g.id} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1">
            <button className="grid size-7 place-items-center rounded-[5px] hover:bg-[#3a3a3a]" title="Guide settings" onClick={() => setOpen(open === g.id ? null : g.id)}>
              {g.type === 'GRID' ? <Grid2x2 size={13} /> : g.type === 'COLUMNS' ? <Columns3 size={13} /> : <Rows3 size={13} />}
            </button>
            <Select
              value={g.type}
              options={[
                { value: 'COLUMNS', label: `Columns (${g.count})` },
                { value: 'ROWS', label: `Rows (${g.count})` },
                { value: 'GRID', label: `Grid (${g.size}px)` },
              ]}
              onChange={(v) => upd(g.id, { type: v })}
              width="100%"
            />
            <IconBtn title={g.visible ? 'Hide' : 'Show'} onClick={() => upd(g.id, { visible: !g.visible })}>
              {g.visible ? <Eye size={13} /> : <EyeOff size={13} />}
            </IconBtn>
            <RemoveBtn title="Remove" onClick={() => ap.set((x) => ({ guides: (x.guides ?? []).filter((y) => y.id !== g.id) }))} />
          </div>
          {open === g.id && (
            <div className="grid grid-cols-2 gap-1.5 rounded-[5px] bg-[#232323] p-2">
              {g.type === 'GRID' ? (
                <NumField label="▦" title="Size" value={g.size} min={1} onChange={(v) => upd(g.id, { size: v }, true)} onCommit={ap.commit} />
              ) : (
                <>
                  <NumField label="#" title="Count" value={g.count} min={1} max={100} onChange={(v) => upd(g.id, { count: Math.round(v) }, true)} onCommit={ap.commit} />
                  <NumField label="G" title="Gutter" value={g.gutter} min={0} onChange={(v) => upd(g.id, { gutter: v }, true)} onCommit={ap.commit} />
                  <NumField label="M" title="Margin" value={g.margin} min={0} onChange={(v) => upd(g.id, { margin: v }, true)} onCommit={ap.commit} />
                </>
              )}
              <div className="col-span-2 flex h-7 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
                <Swatch color={g.color} opacity={g.opacity} onPick={(c) => upd(g.id, { color: c }, true)} />
                <HexField color={g.color} onChange={(c) => upd(g.id, { color: c })} />
                <span className="text-[11px] text-[#9a9a9a]">{Math.round(g.opacity * 100)}%</span>
              </div>
            </div>
          )}
        </div>
      ))}
      {guides.length > 0 && <div className="text-[10.5px] text-[#8c8c8c]">⌃G shows or hides every guide</div>}
    </Section>
  );
}

/** Pressing F shows Figma's frame presets in place of the design properties. */
function FramePresets({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const [open, setOpen] = useState<string | null>('Desktop');
  const add = (name: string, w: number, h: number) => {
    const doc = st.docRef.current;
    const page = st.pageRef.current;
    const tops = childrenOf(doc, page).map((id) => doc.nodes[id]).filter(Boolean);
    // to the right of everything on the page, top-aligned with the first row — where Figma puts it
    let x: number;
    let y: number;
    if (tops.length) {
      x = Math.max(...tops.map((t) => t.x + t.w)) + 100;
      y = Math.min(...tops.map((t) => t.y));
    } else {
      const cam = st.camRef.current;
      const vp = ctx.viewport();
      x = Math.round((vp.w / 2 - cam.x) / cam.zoom - w / 2);
      y = Math.round((vp.h / 2 - cam.y) / cam.zoom - h / 2);
    }
    const id = st.edit((d) => {
      const n = makeNode('FRAME', page, { x, y, w, h }, { name });
      d.add(n);
      return n.id;
    });
    st.setSelection([id]);
    st.setTool('MOVE');
    setTimeout(() => fitBox(ctx, absBox(st.docRef.current, id), 1), 0);
  };
  return (
    <div className="pb-6">
      <div className="px-4 pb-2 pt-3 text-[13px] font-semibold">Frame</div>
      {FRAME_PRESETS.map((g) => (
        <div key={g.group} className="border-b" style={{ borderColor: C.line }}>
          <button className="flex h-10 w-full items-center gap-2 px-3 text-left text-[12px] text-white hover:bg-[#333]" onClick={() => setOpen(open === g.group ? null : g.group)}>
            <span className="w-3 text-[9px] text-[#b3b3b3]">{open === g.group ? '▼' : '▶'}</span>
            {g.group}
          </button>
          {open === g.group && (
            <div className="pb-2">
              {g.items.map(([name, w, h]) => (
                <button key={name} className="flex h-9 w-full items-center px-3 pl-8 text-left text-[12px] text-white hover:bg-[#383838]" onClick={() => add(name, w, h)}>
                  <span className="truncate">{name}</span>
                  <span className="ml-auto pl-3 text-[11px] text-[#9a9a9a] tabular-nums">
                    {w}×{h}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="px-4 pt-3 text-[11px] leading-relaxed text-[#8c8c8c]">Or drag on the canvas to draw a frame of any size.</div>
    </div>
  );
}

function Header({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const st = ctx.store;
  const doc = st.doc;
  const n = nodes[0];
  if (nodes.length > 1) {
    const framesOnly = nodes.every((x) => x.type === 'FRAME' || x.type === 'COMPONENT') && !nodes.some((x) => !!x.mainRef);
    const allComponents = nodes.every((x) => x.type === 'COMPONENT');
    const anyInstance = nodes.some((x) => x.type === 'INSTANCE');
    return (
      <div className="border-b px-4 py-3" style={{ borderColor: C.line }}>
        <div className="text-[11px] font-semibold">{nodes.length} layers selected</div>
        {(framesOnly || anyInstance) && (
          <div className="mt-2 flex flex-wrap gap-1">
            {framesOnly && !allComponents && <SmallBtn onClick={() => runAction(ctx, 'cmp.create')}>Create components</SmallBtn>}
            {framesOnly && <SmallBtn onClick={() => runAction(ctx, allComponents ? 'cmp.variants' : 'cmp.set')}>{allComponents ? 'Combine as variants' : 'Create component set'}</SmallBtn>}
            {anyInstance && <SmallBtn onClick={() => runAction(ctx, 'cmp.detach')}>Detach instances</SmallBtn>}
          </div>
        )}
      </div>
    );
  }
  const instance = n.type === 'INSTANCE' ? n : null;
  const main = instance?.componentId ? doc.nodes[instance.componentId] : null;
  const set = main && doc.nodes[main.parent]?.type === 'COMPONENT_SET' ? doc.nodes[main.parent] : null;
  const variants = set ? set.children.map((c) => doc.nodes[c]).filter(Boolean) : [];
  const current = main ? variantProps(main.name) : {};
  const propNames = [...new Set(variants.flatMap((v) => Object.keys(variantProps(v.name))))];
  const insideInst = !!n.mainRef;
  return (
    <div className="border-b px-4 py-3" style={{ borderColor: C.line }}>
      <div className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'COMPONENT_SET' ? C.purple : '#fff' }}>
        {n.type === 'COMPONENT' && <Component size={13} />}
        {n.type === 'INSTANCE' && <Diamond size={13} />}
        {n.type === 'COMPONENT_SET' && <LayoutGrid size={13} />}
        {n.type === 'FRAME' || n.type === 'GROUP' ? (
          <TypeMenu ctx={ctx} n={n} />
        ) : (
          <span className="truncate">{instance ? (main ? (set ? set.name : main.name) : 'Missing component') : TYPE_LABEL[n.type]}</span>
        )}
        <div className="ml-auto flex items-center">
          <IconBtn title="Copy CSS" onClick={() => runAction(ctx, 'edit.copyCss')}>
            <Code2 size={14} />
          </IconBtn>
          {n.type !== 'COMPONENT' && n.type !== 'INSTANCE' && n.type !== 'COMPONENT_SET' && !insideInst && (
            <IconBtn title={`Create component (${keyLabel('mod+alt+KeyK')})`} onClick={() => runAction(ctx, 'cmp.create')}>
              <Component size={14} />
            </IconBtn>
          )}
        </div>
      </div>
      {n.type === 'COMPONENT' && (
        <div className="mt-2 flex flex-col gap-2">
          <TextField value={n.description ?? ''} placeholder="Add a description" onCommit={(v) => st.edit((d) => setProps(d, n.id, { description: v }))} />
          <div className="flex gap-1">
            <SmallBtn onClick={() => runAction(ctx, 'cmp.instance')}>Create instance</SmallBtn>
            {doc.nodes[n.parent]?.type !== 'COMPONENT_SET' && <SmallBtn onClick={() => runAction(ctx, 'cmp.variants')}>Add variants</SmallBtn>}
          </div>
        </div>
      )}
      {n.type === 'COMPONENT_SET' && (
        <div className="mt-2 flex flex-col gap-2">
          {[...new Set(n.children.flatMap((c) => Object.keys(variantProps(doc.nodes[c]?.name ?? ''))))].map((p) => (
            <div key={p} className="flex items-center justify-between text-[11px] text-[#e6e6e6]">
              <span>{p}</span>
              <span className="text-[#8c8c8c]">{[...new Set(n.children.map((c) => variantProps(doc.nodes[c]?.name ?? '')[p]).filter(Boolean))].join(', ')}</span>
            </div>
          ))}
          <SmallBtn onClick={() => runAction(ctx, 'cmp.addVariant')}>+ Add variant</SmallBtn>
        </div>
      )}
      {instance && (
        <div className="mt-2 flex flex-col gap-2">
          {propNames.length > 0 && <div className="text-[11px] text-[#8c8c8c]">Current variant</div>}
          {propNames.map((p) => {
            const values = [...new Set(variants.map((v) => variantProps(v.name)[p]).filter(Boolean))];
            const pick = (v: string) => {
              const want = { ...current, [p]: v };
              const match = variants.find((x) => Object.entries(want).every(([k, val]) => variantProps(x.name)[k] === val)) ?? variants.find((x) => variantProps(x.name)[p] === v);
              if (match) st.edit((d) => setProps(d, instance.id, { componentId: match.id }));
            };
            const truthy = (v: string) => /^(on|true|yes|enabled|active|checked)$/i.test(v);
            const falsy = (v: string) => /^(off|false|no|disabled|inactive|unchecked)$/i.test(v);
            const boolLike = values.length === 2 && values.some(truthy) && values.some(falsy);
            if (boolLike) {
              const onValue = values.find(truthy)!;
              const offValue = values.find(falsy)!;
              const on = (current[p] ?? values[0]) === onValue;
              return (
                <div key={p} className="flex items-center justify-between text-[11px] text-[#e6e6e6]">
                  <span className="truncate">{p}</span>
                  <button role="switch" aria-checked={on} title={`${offValue} / ${onValue}`} className="relative h-4 w-7 rounded-full transition-colors" style={{ background: on ? '#0D99FF' : '#5a5a5a' }} onClick={() => pick(on ? offValue : onValue)}>
                    <span className="absolute top-0.5 size-3 rounded-full bg-white transition-all" style={{ left: on ? 14 : 2 }} />
                  </button>
                </div>
              );
            }
            return (
              <div key={p} className="grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
                <span className="truncate">{p}</span>
                <Select
                  value={current[p] ?? values[0]}
                  options={values.map((v) => ({ value: v, label: v }))}
                  onChange={(v) => {
                    const want = { ...current, [p]: v };
                    const match =
                      variants.find((x) => Object.entries(want).every(([k, val]) => variantProps(x.name)[k] === val)) ?? variants.find((x) => variantProps(x.name)[p] === v);
                    if (match) st.edit((d) => setProps(d, instance.id, { componentId: match.id }));
                  }}
                />
              </div>
            );
          })}
          <div className="flex flex-wrap gap-1">
            <SmallBtn onClick={() => runAction(ctx, 'cmp.main')}>Go to main</SmallBtn>
            <SmallBtn onClick={() => runAction(ctx, 'cmp.reset')}>Reset</SmallBtn>
            <SmallBtn onClick={() => runAction(ctx, 'cmp.detach')}>Detach</SmallBtn>
          </div>
        </div>
      )}
      {insideInst && (
        <div className="mt-2 flex gap-1">
          <SmallBtn onClick={() => runAction(ctx, 'cmp.main')}>Go to main</SmallBtn>
          {!!n.overrides?.length && <SmallBtn onClick={() => runAction(ctx, 'cmp.reset')}>Reset changes</SmallBtn>}
        </div>
      )}
    </div>
  );
}

function TextSection({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const ap = useApply(ctx, nodes.map((n) => n.id));
  const n = nodes[0];
  const same = <K extends keyof BNode>(k: K) => nodes.every((x) => x[k] === n[k]);
  const fonts = FONTS.includes(n.fontFamily ?? '') ? FONTS : [n.fontFamily ?? 'Inter', ...FONTS];
  const [picker, setPicker] = useState<{ x: number; y: number } | null>(null);
  const style = n.textStyle ? ctx.store.doc.system?.text.find((t) => t.id === n.textStyle) : undefined;
  const resizing = n.sizeH === 'HUG' ? 'AUTO_W' : n.sizeV === 'HUG' ? 'AUTO_H' : 'FIXED';
  return (
    <Section
      title="Typography"
      actions={
        <IconBtn title="Text styles" active={!!style} onClick={() => setPicker(anchorOf())}>
          <Grid2x2 size={14} />
        </IconBtn>
      }
    >
      {picker && <TextStylePicker ctx={ctx} anchor={picker} close={() => setPicker(null)} current={n.textStyle} />}
      {style && same('textStyle') && (
        <div className="flex h-8 items-center gap-2.5 rounded-[5px] bg-[#383838] px-2">
          <span className="text-[15px] leading-none" style={{ fontFamily: style.fontFamily, fontWeight: style.fontWeight }}>
            Ag
          </span>
          <button className="min-w-0 flex-1 truncate text-left text-[11.5px]" onClick={() => setPicker(anchorOf())}>
            {style.group} / {style.name} <span className="text-[#9a9a9a]">· {style.fontSize}/{style.lineHeight}</span>
          </button>
          <IconBtn title="Detach style" onClick={() => ap.set({ textStyle: undefined })}>
            <Unlink size={13} />
          </IconBtn>
        </div>
      )}
      <StringVar ctx={ctx} nodes={nodes} k="text" label="Content" empty="Apply text variable" />
      <Sub>Resizing</Sub>
      <Seg>
        <SegBtn title="Auto width" active={resizing === 'AUTO_W'} onClick={() => ap.set({ sizeH: 'HUG', sizeV: 'HUG' })}>
          <ArrowRightToLine size={14} />
        </SegBtn>
        <SegBtn title="Auto height" active={resizing === 'AUTO_H'} onClick={() => ap.set({ sizeH: 'FIXED', sizeV: 'HUG' })}>
          <WrapText size={14} />
        </SegBtn>
        <SegBtn title="Fixed size" active={resizing === 'FIXED'} onClick={() => ap.set({ sizeH: 'FIXED', sizeV: 'FIXED' })}>
          <RectangleHorizontal size={14} />
        </SegBtn>
      </Seg>
      {n.vars?.fontFamily ? null : <Select value={n.fontFamily ?? 'Inter'} mixed={!same('fontFamily')} options={fonts.map((f) => ({ value: f, label: f }))} onChange={(v) => ap.set({ fontFamily: v })} width="100%" />}
      <StringVar ctx={ctx} nodes={nodes} k="fontFamily" label="Font" empty="Apply font variable" />
      <div className="grid grid-cols-2 gap-2">
        <Select value={n.fontWeight ?? 400} mixed={!same('fontWeight')} options={WEIGHTS} onChange={(v) => ap.set({ fontWeight: v })} />
        <BindNum ctx={ctx} nodes={nodes} k="fontSize" title="Font size" value={n.fontSize ?? 16} mixed={!same('fontSize')} min={1} onChange={(v) => ap.setLive({ fontSize: v })} onCommit={ap.commit} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <LineHeightField ctx={ctx} nodes={nodes} />
        <BindNum ctx={ctx} nodes={nodes} k="letterSpacing" label="|A|" title="Letter spacing" value={n.letterSpacing ?? 0} mixed={!same('letterSpacing')} suffix="%" onChange={(v) => ap.setLive({ letterSpacing: v })} onCommit={ap.commit} />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex">
          {(
            [
              ['LEFT', AlignLeft],
              ['CENTER', AlignCenter],
              ['RIGHT', AlignRight],
              ['JUSTIFY', AlignJustify],
            ] as const
          ).map(([v, Icon]) => (
            <IconBtn key={v} active={n.textAlign === v} title={`Align ${v.toLowerCase()}`} onClick={() => ap.set({ textAlign: v })}>
              <Icon size={14} />
            </IconBtn>
          ))}
        </div>
        <div className="flex">
          {(
            [
              ['TOP', ArrowUpToLine],
              ['CENTER', FoldVertical],
              ['BOTTOM', ArrowDownToLine],
            ] as const
          ).map(([v, Icon]) => (
            <IconBtn key={v} active={(n.textAlignV ?? 'TOP') === v} title={`Align ${v.toLowerCase()}`} onClick={() => ap.set({ textAlignV: v })}>
              <Icon size={14} />
            </IconBtn>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex">
          <IconBtn title="Italic (⌘I)" active={n.italic} onClick={() => ap.set((x) => ({ italic: !x.italic }))}>
            <Italic size={14} />
          </IconBtn>
          <IconBtn title="Underline (⌘U)" active={n.underline} onClick={() => ap.set((x) => ({ underline: !x.underline }))}>
            <Underline size={14} />
          </IconBtn>
          <IconBtn title="Strikethrough (⇧⌘X)" active={n.strike} onClick={() => ap.set((x) => ({ strike: !x.strike }))}>
            <Strikethrough size={14} />
          </IconBtn>
        </div>
        <Select
          value={n.textCase ?? 'NONE'}
          options={[
            { value: 'NONE', label: 'As typed' },
            { value: 'UPPER', label: 'UPPERCASE' },
            { value: 'LOWER', label: 'lowercase' },
            { value: 'TITLE', label: 'Title Case' },
          ]}
          onChange={(v) => ap.set({ textCase: v })}
        />
      </div>

    </Section>
  );
}

function LineHeightField({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const ap = useApply(ctx, nodes.map((n) => n.id));
  const n = nodes[0];
  const auto = n.lineHeight == null;
  const [t, setT] = useState<string | null>(null);
  return (
    <label className="flex h-7 items-center gap-1 rounded-[5px] border border-transparent bg-[#383838] px-1.5 text-[11px] hover:border-[#4a4a4a] focus-within:!border-[#0D99FF]" title="Line height (px, or Auto)">
      <span className="w-4 text-center text-[#8c8c8c]">A↕</span>
      <input
        className="w-full bg-transparent text-white outline-none"
        value={t ?? (auto ? 'Auto' : String(Math.round((n.lineHeight ?? 0) * 100) / 100))}
        onFocus={(e) => {
          setT(e.currentTarget.value);
          e.currentTarget.select();
        }}
        onChange={(e) => setT(e.target.value)}
        onBlur={() => {
          const v = (t ?? '').trim().toLowerCase();
          if (v === 'auto' || v === '') ap.set({ lineHeight: null });
          else if (v.endsWith('%')) ap.set((x) => ({ lineHeight: ((parseFloat(v) || 100) / 100) * (x.fontSize ?? 16) }));
          else if (!isNaN(parseFloat(v))) ap.set({ lineHeight: parseFloat(v) });
          setT(null);
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
        }}
      />
    </label>
  );
}

function Paints({ ctx, nodes, kind, title }: { ctx: EditorCtx; nodes: BNode[]; kind: 'fills' | 'strokes'; title: string }) {
  const ap = useApply(ctx, nodes.map((n) => n.id));
  const n = nodes[0];
  const same = nodes.every((x) => JSON.stringify(x[kind].map((p) => ({ ...p, id: 0 }))) === JSON.stringify(n[kind].map((p) => ({ ...p, id: 0 }))));
  const paints = n[kind];
  const imgInput = useRef<HTMLInputElement>(null);
  const editIdx = useRef(0);
  const update = (i: number, patch: Partial<Paint>, liveMode = false) => {
    const fn = (x: BNode) => ({ [kind]: (same ? paints : x[kind]).map((p, j) => (j === i ? { ...p, ...patch } : p)) }) as Partial<BNode>;
    if (liveMode) ap.setLive(fn);
    else ap.set(fn);
  };
  const styles = ctx.store.doc.colorStyles ?? [];
  const store = ctx.store.doc.variables;
  const [picker, setPicker] = useState<{ x: number; y: number; index?: number } | null>(null);
  const addPaint = () =>
    ap.set((x) => ({
      [kind]: [...(same ? paints : x[kind]), solid(kind === 'fills' ? (x[kind].length ? '#000000' : x.type === 'TEXT' ? '#000000' : '#D9D9D9') : '#000000', kind === 'fills' && x[kind].length ? 0.2 : 1)],
    }));
  return (
    <Section
      title={title}
      onAdd={same && paints.length ? undefined : addPaint}
      actions={
        <>
          <IconBtn title="Apply styles and variables" active={paints.some((p) => p.var)} onClick={() => setPicker({ ...anchorOf(), index: undefined })}>
            <Grid2x2 size={14} />
          </IconBtn>
          <AddBtn title={`Add ${kind === 'fills' ? 'fill' : 'stroke'}`} onClick={addPaint} />
        </>
      }
    >
      {picker && (
        <VariablePicker
          ctx={ctx}
          anchor={picker}
          title={kind === 'fills' ? 'Fill variables' : 'Stroke variables'}
          nodeId={nodes[0].id}
          close={() => setPicker(null)}
          current={picker.index !== undefined ? paints[picker.index]?.var : paints[paints.length - 1]?.var}
          fit={(v) => nodes.every((x) => fits(v, kind === 'fills' ? 'fill' : 'stroke', x))}
          onPick={(v) => paintVarPicker(ctx, nodes.map((x) => x.id), kind, picker.index, v)}
        />
      )}
      {!same ? (
        <div className="text-[11px] text-[#8c8c8c]">Click + to replace mixed {kind}</div>
      ) : (
        [...paints].reverse().map((p) => {
          const i = paints.indexOf(p);
          return (
            <div key={p.id} className="flex items-center gap-1">
              <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5" style={{ opacity: p.visible ? 1 : 0.45 }}>
                <Swatch color={p.color} opacity={p.opacity} image={p.type === 'IMAGE' ? p.src : undefined} onPick={(c) => update(i, { color: c }, true)} />
                {p.var && store?.vars.find((t) => t.id === p.var) ? (
                  <button className="min-w-0 flex-1 truncate text-left text-[11px] text-white" title={store.vars.find((t) => t.id === p.var)!.description || 'Change variable'} onClick={() => setPicker({ ...anchorOf(), index: i })}>
                    {store.vars.find((t) => t.id === p.var)!.name}
                  </button>
                ) : p.type === 'IMAGE' ? (
                  <button
                    className="flex-1 text-left text-[11px] text-white"
                    onClick={() => {
                      editIdx.current = i;
                      imgInput.current?.click();
                    }}
                  >
                    Image
                  </button>
                ) : (
                  <HexField color={p.color} onChange={(c) => update(i, { color: c })} />
                )}
                {p.var && (
                  <button className="grid size-5 shrink-0 place-items-center rounded text-[#b3b3b3] hover:text-white" title="Detach variable" onClick={() => update(i, { var: undefined })}>
                    <Unlink size={12} />
                  </button>
                )}
                {p.type !== 'IMAGE' && !p.var && (
                  <input
                    className="w-9 bg-transparent text-right text-[11px] text-white outline-none"
                    defaultValue={`${Math.round(p.opacity * 100)}%`}
                    key={p.opacity}
                    onFocus={(e) => e.currentTarget.select()}
                    onBlur={(e) => {
                      const v = parseFloat(e.currentTarget.value);
                      if (!isNaN(v)) update(i, { opacity: Math.min(100, Math.max(0, v)) / 100 });
                    }}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
                    }}
                  />
                )}
              </div>
              {kind === 'fills' && (
                <Select
                  value={p.type}
                  options={[
                    { value: 'SOLID', label: 'Solid' },
                    { value: 'LINEAR', label: 'Linear' },
                    { value: 'IMAGE', label: 'Image' },
                  ]}
                  onChange={(v) => {
                    if (v === 'IMAGE') {
                      editIdx.current = i;
                      imgInput.current?.click();
                    } else update(i, { type: v, to: p.to ?? '#FFFFFF' });
                  }}
                  width={22}
                />
              )}
              <IconBtn title={p.visible ? 'Hide' : 'Show'} onClick={() => update(i, { visible: !p.visible })}>
                {p.visible ? <Eye size={13} /> : <EyeOff size={13} />}
              </IconBtn>
              <RemoveBtn title="Remove" onClick={() => ap.set({ [kind]: paints.filter((_, j) => j !== i) } as Partial<BNode>)} />
            </div>
          );
        })
      )}
      {same &&
        paints.map((p, i) =>
          p.type === 'LINEAR' ? (
            <div key={`to${p.id}`} className="flex h-7 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
              <span className="text-[10px] text-[#8c8c8c]">to</span>
              <Swatch color={p.to ?? '#FFFFFF'} onPick={(c) => update(i, { to: c }, true)} />
              <HexField color={p.to ?? '#FFFFFF'} onChange={(c) => update(i, { to: c })} />
            </div>
          ) : null,
        )}
      {kind === 'fills' && same && styles.length > 0 && paints.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {styles.map((s) => (
            <button key={s.id} title={`Apply ${s.name}`} className="size-5 rounded-[4px] border border-white/15" style={{ background: s.color }} onClick={() => update(paints.length - 1, { color: s.color, type: 'SOLID', opacity: 1 })} />
          ))}
        </div>
      )}
      {kind === 'strokes' && paints.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <NumField label="≡" title="Stroke weight" value={n.strokeWeight} min={0} onChange={(v) => ap.setLive({ strokeWeight: v })} onCommit={ap.commit} />
          <Select
            value={n.strokeAlign}
            options={[
              { value: 'INSIDE', label: 'Inside' },
              { value: 'CENTER', label: 'Center' },
              { value: 'OUTSIDE', label: 'Outside' },
            ]}
            onChange={(v) => ap.set({ strokeAlign: v })}
          />
        </div>
      )}
      <input
        ref={imgInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          const { src } = await fileToDataUrl(f);
          update(editIdx.current, { type: 'IMAGE', src, fit: 'FILL', opacity: 1 });
        }}
      />
      {kind === 'fills' && same && paints.some((p) => p.type === 'IMAGE') && (
        <div className="flex items-center gap-2 text-[11px] text-[#b3b3b3]">
          <ImageIcon size={12} />
          <Select
            value={paints.find((p) => p.type === 'IMAGE')?.fit ?? 'FILL'}
            options={[
              { value: 'FILL', label: 'Fill' },
              { value: 'FIT', label: 'Fit' },
            ]}
            onChange={(v) => update(paints.findIndex((p) => p.type === 'IMAGE'), { fit: v })}
          />
        </div>
      )}
    </Section>
  );
}

function Effects({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const ap = useApply(ctx, nodes.map((n) => n.id));
  const n = nodes[0];
  const [open, setOpen] = useState<string | null>(null);
  const [fxPicker, setFxPicker] = useState<{ x: number; y: number } | null>(null);
  const [shadowPick, setShadowPick] = useState<{ id: string; x: number; y: number } | null>(null);
  const fxStyle = n.effectStyle ? ctx.store.doc.system?.effects.find((e) => e.id === n.effectStyle) : undefined;
  const addEffect = () => ap.set((x) => ({ effects: [...x.effects, { id: uid(), type: 'DROP_SHADOW', visible: true, x: 0, y: 4, blur: 4, spread: 0, color: '#000000', opacity: 0.25 }] }));
  const upd = (id: string, patch: Partial<Effect>, live = false) => (live ? ap.setLive : ap.set)((x) => ({ effects: x.effects.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  return (
    <Section
      title="Effects"
      onAdd={n.effects.length ? undefined : addEffect}
      actions={
        <>
          <IconBtn title="Effect styles" active={!!n.effectStyle} onClick={() => setFxPicker(anchorOf())}>
            <Grid2x2 size={14} />
          </IconBtn>
          <AddBtn title="Add effect" onClick={addEffect} />
        </>
      }
    >
      {shadowPick && (
        <VariablePicker
          ctx={ctx}
          anchor={shadowPick}
          title="Shadow colour"
          nodeId={n.id}
          close={() => setShadowPick(null)}
          fit={(v) => fits(v, 'effect')}
          onPick={(v) => upd(shadowPick.id, { colorVar: v.id })}
        />
      )}
      {fxPicker && <EffectPicker ctx={ctx} anchor={fxPicker} close={() => setFxPicker(null)} current={n.effectStyle} />}
      {fxStyle && (
        <div className="flex h-8 items-center gap-2 rounded-[5px] bg-[#383838] px-2 text-[11.5px]">
          <span className="size-4 rounded-[4px] bg-white" style={{ boxShadow: '0 2px 4px rgba(0,0,0,.4)' }} />
          <span className="flex-1 truncate">{fxStyle.name}</span>
          <IconBtn title="Detach effect style" onClick={() => ap.set({ effectStyle: undefined })}>
            <Unlink size={13} />
          </IconBtn>
        </div>
      )}
      {n.effects.map((e) => (
        <div key={e.id} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1">
            <button className="grid size-7 place-items-center rounded-[5px] hover:bg-[#3a3a3a]" title="Effect settings" onClick={() => setOpen(open === e.id ? null : e.id)}>
              <span className="size-3 rounded-[3px] border border-white/60" style={{ boxShadow: e.type.includes('SHADOW') ? '1px 1px 0 rgba(255,255,255,.5)' : undefined, filter: e.type.includes('BLUR') ? 'blur(1px)' : undefined }} />
            </button>
            <Select
              value={e.type}
              options={[
                { value: 'DROP_SHADOW', label: 'Drop shadow' },
                { value: 'INNER_SHADOW', label: 'Inner shadow' },
                { value: 'LAYER_BLUR', label: 'Layer blur' },
                { value: 'BACKGROUND_BLUR', label: 'Background blur' },
              ]}
              onChange={(v) => upd(e.id, { type: v })}
              width="100%"
            />
            <IconBtn title={e.visible ? 'Hide' : 'Show'} onClick={() => upd(e.id, { visible: !e.visible })}>
              {e.visible ? <Eye size={13} /> : <EyeOff size={13} />}
            </IconBtn>
            <RemoveBtn title="Remove" onClick={() => ap.set((x) => ({ effects: x.effects.filter((f) => f.id !== e.id) }))} />
          </div>
          {open === e.id && (
            <div className="grid grid-cols-2 gap-1.5 rounded-[5px] bg-[#232323] p-2">
              {e.type.includes('SHADOW') && (
                <>
                  <NumField label="X" value={e.x} onChange={(v) => upd(e.id, { x: v }, true)} onCommit={ap.commit} />
                  <NumField label="Y" value={e.y} onChange={(v) => upd(e.id, { y: v }, true)} onCommit={ap.commit} />
                </>
              )}
              <NumField label="B" title="Blur" value={e.blur} min={0} onChange={(v) => upd(e.id, { blur: v }, true)} onCommit={ap.commit} />
              {e.type.includes('SHADOW') && <NumField label="S" title="Spread" value={e.spread} onChange={(v) => upd(e.id, { spread: v }, true)} onCommit={ap.commit} />}
              {e.type.includes('SHADOW') && (
                <div className="col-span-2 flex h-7 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
                  <Swatch color={e.color} opacity={e.opacity} onPick={(c) => upd(e.id, { color: c, colorVar: undefined }, true)} />
                  {e.colorVar && ctx.store.doc.variables?.vars.find((x) => x.id === e.colorVar) ? (
                    <button className="min-w-0 flex-1 truncate text-left text-[11px]" title="Shadow colour variable — click to detach" onClick={() => upd(e.id, { colorVar: undefined })}>
                      {ctx.store.doc.variables.vars.find((x) => x.id === e.colorVar)!.name}
                    </button>
                  ) : (
                    <HexField color={e.color} onChange={(c) => upd(e.id, { color: c, colorVar: undefined })} />
                  )}
                  {ctx.store.doc.variables?.vars.some((x) => fits(x, 'effect')) && (
                    <button className="grid size-5 shrink-0 place-items-center rounded text-[#9a9a9a] hover:text-white" title="Apply colour variable to the shadow" onClick={(ev) => setShadowPick({ id: e.id, x: Math.min(ev.clientX, window.innerWidth - 270), y: ev.clientY })}>
                      <Hexagon size={11} />
                    </button>
                  )}
                  <input
                    className="w-9 bg-transparent text-right text-[11px] text-white outline-none"
                    defaultValue={`${Math.round(e.opacity * 100)}%`}
                    key={e.opacity}
                    onBlur={(ev) => {
                      const v = parseFloat(ev.currentTarget.value);
                      if (!isNaN(v)) upd(e.id, { opacity: Math.min(100, Math.max(0, v)) / 100 });
                    }}
                    onKeyDown={(ev) => {
                      ev.stopPropagation();
                      if (ev.key === 'Enter') (ev.currentTarget as HTMLInputElement).blur();
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </Section>
  );
}

function ExportSection({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const [rows, setRows] = useState<{ scale: number; format: 'PNG' | 'JPG' | 'SVG' }[]>([]);
  const addRow = () => setRows((r) => [...r, { scale: r.length ? r[r.length - 1].scale + 1 : 1, format: 'PNG' }]);
  const run = async () => {
    const list = rows.length ? rows : [{ scale: 1, format: 'PNG' as const }];
    for (const n of nodes)
      for (const r of list) {
        try {
          const blob = await exportNode(ctx.store.docRef.current, n.id, r.format, r.scale);
          download(blob, `${n.name}${r.scale !== 1 ? `@${r.scale}x` : ''}.${r.format.toLowerCase()}`);
        } catch (err) {
          ctx.toast((err as Error).message);
        }
      }
  };
  return (
    <Section title="Export" onAdd={rows.length ? undefined : addRow} actions={<AddBtn title="Add export setting" onClick={addRow} />}>
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-1">
          <Select value={r.scale} options={[0.5, 0.75, 1, 1.5, 2, 3, 4].map((v) => ({ value: v, label: `${v}x` }))} onChange={(v) => setRows((rs) => rs.map((x, j) => (j === i ? { ...x, scale: v } : x)))} width="40%" />
          <Select value={r.format} options={(['PNG', 'JPG', 'SVG'] as const).map((v) => ({ value: v, label: v }))} onChange={(v) => setRows((rs) => rs.map((x, j) => (j === i ? { ...x, format: v } : x)))} width="40%" />
          <RemoveBtn title="Remove" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button className="h-7 rounded-[5px] border text-[11px] text-white hover:bg-[#3a3a3a]" style={{ borderColor: C.line }} onClick={run}>
        Export {nodes.length === 1 ? nodes[0].name : `${nodes.length} layers`}
      </button>
      <button className="h-7 rounded-[5px] border text-[11px] hover:bg-[#3a3a3a]" style={{ borderColor: C.purple, color: '#d6bcff' }} onClick={() => runAction(ctx, 'edit.copyFigma')}>
        Copy for Figma (auto layout)
      </button>
    </Section>
  );
}

/* ---------- nothing selected: page settings & local styles ---------- */

function PageDesign({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const page = st.doc.pages.find((p) => p.id === st.pageId)!;
  const styles = st.doc.colorStyles ?? [];
  const setPageBg = (c: string) =>
    st.edit((d) => {
      const p = d.page(page.id)!;
      p.bg = c;
    });
  return (
    <div>
      <Section title="Page">
        <div className="flex h-7 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
          <Swatch color={page.bg} onPick={setPageBg} />
          <HexField color={page.bg} onChange={setPageBg} />
        </div>
        <ModeTags ctx={ctx} target={{ kind: 'page', id: page.id }} />
      </Section>
      <LocalVariables ctx={ctx} />
      <LocalStyles ctx={ctx} />
      <Section
        title="Colour styles"
        actions={
          <AddBtn
            title="Create colour style"
            onClick={() =>
              st.edit((d) => {
                d.doc.colorStyles = [...(d.doc.colorStyles ?? []), { id: uid(), name: `Colour ${(d.doc.colorStyles?.length ?? 0) + 1}`, color: '#0D99FF' }];
              })
            }
          />
        }
      >
        {styles.length === 0 && <div className="text-[11px] text-[#8c8c8c]">Saved colours appear under every fill.</div>}
        {styles.map((s) => (
          <div key={s.id} className="flex items-center gap-2">
            <div className="flex h-7 flex-1 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
              <Swatch color={s.color} onPick={(c) => st.edit((d) => (d.doc.colorStyles = d.doc.colorStyles!.map((x) => (x.id === s.id ? { ...x, color: c } : x))))} />
              <input
                className="w-full bg-transparent text-[11px] text-white outline-none"
                defaultValue={s.name}
                onBlur={(e) => {
                  const v = e.currentTarget.value;
                  st.edit((d) => (d.doc.colorStyles = d.doc.colorStyles!.map((x) => (x.id === s.id ? { ...x, name: v } : x))));
                }}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </div>
            <RemoveBtn title="Delete style" onClick={() => st.edit((d) => (d.doc.colorStyles = d.doc.colorStyles!.filter((x) => x.id !== s.id)))} />
          </div>
        ))}
      </Section>
      <SpacingSection ctx={ctx} />
      <Section title="Export">
        <div className="text-[11px] text-[#8c8c8c]">Select a layer to export it, or copy it into Figma with real auto layout.</div>
      </Section>
    </div>
  );
}

/* ---------- prototype tab ---------- */

function PrototypeTab({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const doc = st.doc;
  const n = st.selection.length === 1 ? doc.nodes[st.selection[0]] : null;
  const frames = childrenOf(doc, st.pageId)
    .flatMap((id) => (doc.nodes[id]?.type === 'SECTION' ? doc.nodes[id].children : [id]))
    .filter((id) => doc.nodes[id] && isFrameish(doc.nodes[id]) && doc.nodes[id].type !== 'COMPONENT_SET');
  if (!n)
    return (
      <Section title="Flows">
        <div className="text-[11px] leading-relaxed text-[#8c8c8c]">Select a layer and add an interaction: on click, navigate to another frame. Press ▷ to play from the first frame.</div>
      </Section>
    );
  const own = ancestors(doc, n.id).concat(n.id).find((a) => frames.includes(a));
  return (
    <Section title="Interactions">
      <div className="flex items-center gap-2 text-[11px] text-[#e6e6e6]">
        <LinkIcon size={12} /> On click → Navigate to
      </div>
      <Select
        value={n.link ?? ''}
        options={[{ value: '', label: 'None' }, ...frames.filter((f) => f !== own).map((f) => ({ value: f, label: doc.nodes[f].name }))]}
        onChange={(v) => st.edit((d) => setProps(d, n.id, { link: v || undefined }))}
        width="100%"
      />
      {(doc.variables?.collections ?? []).some((c) => c.modes.length > 1) && (
        <>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-[#e6e6e6]">
            <Hexagon size={12} /> On click → Set variable mode
          </div>
          <Select
            value={n.linkMode ? `${n.linkMode.collection}|${n.linkMode.mode}` : ''}
            options={[
              { value: '', label: 'None' },
              ...(doc.variables?.collections ?? [])
                .filter((c) => c.modes.length > 1)
                .flatMap((c) => c.modes.map((m) => ({ value: `${c.id}|${m.id}`, label: `${c.name}: ${m.name}` }))),
            ]}
            onChange={(v) => st.edit((d) => setProps(d, n.id, { linkMode: v ? { collection: v.split('|')[0], mode: v.split('|')[1] } : undefined }))}
            width="100%"
          />
        </>
      )}
    </Section>
  );
}



/* ---------- spacing memory ---------- */

function Chip({ children, good, title, onClick }: { children: ReactNode; good?: boolean; title?: string; onClick?: () => void }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex h-6 items-center gap-1 rounded-[5px] px-1.5 text-[11px] tabular-nums hover:brightness-125"
      style={{ background: good === undefined ? '#383838' : good ? 'rgba(20,174,92,0.18)' : 'rgba(245,158,11,0.18)', color: good === undefined ? '#e6e6e6' : good ? '#7BE0A6' : '#FBC56B' }}
    >
      {children}
    </button>
  );
}

/** "How much space did I use over there?" — every spacing and bar height already in this file. */
function SpacingSection({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const g = gridOf(st.doc);
  const settled = useSettled(st.doc);
  const spacing = useMemo(() => spacingStats(settled).slice(0, 18), [settled]);
  const heights = useMemo(() => sizeStats(settled).filter((x) => x.axis === 'h').slice(0, 10), [settled]);
  const copy = (v: number) => {
    void navigator.clipboard?.writeText(String(v)).catch(() => {});
    ctx.toast(`${v} copied`);
  };
  return (
    <Section title="Spacing">
      <Sub>Grid</Sub>
      <div className="grid grid-cols-[1fr_auto] items-center gap-2">
        <Seg>
          {([4, 8] as const).map((b) => (
            <SegBtn key={b} active={g.base === b} onClick={() => st.edit((d) => (d.doc.grid = { ...g, base: b }))}>
              <span className="text-[11px]">{b}px</span>
            </SegBtn>
          ))}
        </Seg>
        <label className="flex items-center gap-1.5 text-[11px] text-[#e6e6e6]">
          <input type="checkbox" checked={g.snap} onChange={() => runAction(ctx, 'view.gridSnap')} /> Snap
        </label>
      </div>
      <Sub>Spacing used in this file</Sub>
      {spacing.length === 0 ? (
        <div className="text-[11px] text-[#8c8c8c]">Gaps, paddings and distances show up here as you design.</div>
      ) : (
        <div className="flex flex-wrap gap-1">
          {spacing.map((x) => (
            <Chip key={x.v} good={onGrid(x.v, g.base)} title={`${x.v}px · used ${x.count}× — ${x.where.join(', ')}\nClick to copy`} onClick={() => copy(x.v)}>
              {x.v}
              <span className="opacity-60">×{x.count}</span>
            </Chip>
          ))}
        </div>
      )}
      {heights.length > 0 && (
        <>
          <Sub>Heights used</Sub>
          <div className="flex flex-col gap-0.5">
            {heights.map((x) => (
              <button key={x.v} className="flex h-6 items-center gap-2 rounded px-1 text-left text-[11px] text-[#e6e6e6] hover:bg-[#333]" title="Click to copy" onClick={() => copy(x.v)}>
                <span className="w-9 tabular-nums" style={{ color: onGrid(x.v, g.base) ? '#7BE0A6' : '#FBC56B' }}>
                  {x.v}
                </span>
                <span className="truncate text-[#b3b3b3]">{x.names.join(', ')}</span>
                <span className="ml-auto text-[#8c8c8c]">×{x.count}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

/* ---------- fit calculator for the selected container ---------- */

function FitSection({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const st = ctx.store;
  const doc = st.doc;
  const g = gridOf(doc);
  const kids = n.children.map((c) => doc.nodes[c]).filter((k) => k?.visible);
  const settled = useSettled(doc);
  const usedSpacing = useMemo(() => spacingStats(settled), [settled]);
  const commonGap = usedSpacing.find((x) => onGrid(x.v, g.base))?.v ?? g.base * 4;
  const defaultPad = n.layout !== 'NONE' ? n.pad[3] : kids.length ? Math.max(0, Math.min(...kids.map((k) => k.x))) : 16;
  const [item, setItem] = useState<number | null>(null);
  const [gap, setGap] = useState<number | null>(null);
  const [pad, setPad] = useState<number | null>(null);
  const [want, setWant] = useState(3);
  const itemW = item ?? (kids[0] ? Math.round(kids[0].w) : 120);
  const gapV = gap ?? (n.layout !== 'NONE' ? n.gap : commonGap);
  const padV = pad ?? defaultPad;
  // 4 is the finest on-grid step in a 4/8 system, so 12, 20, 28 all count as clean widths
  const r = fit(n.w, padV, itemW, gapV, UNIT, want);
  const usedHeights = sizeStats(doc).filter((x) => x.axis === 'h' && x.names.some((nm) => /bar|header|nav/i.test(nm))).slice(0, 4);

  const arrange = (cols: number, gapUse = gapV, padUse = padV) =>
    st.edit((d) => {
      const f = d.mut(n.id);
      f.layout = 'GRID';
      f.gridCols = cols;
      f.gap = gapUse;
      f.rowGap = gapUse;
      f.pad = [padUse, padUse, padUse, padUse];
      f.sizeH = 'FIXED';
      if (f.sizeV === 'FIXED' && !f.children.length) f.sizeV = 'HUG';
      for (const c of f.children) {
        const k = d.mut(c);
        if (!k.absolute) k.sizeH = 'FILL';
      }
    });
  const fillRow = (cols: number) =>
    st.edit((d) => {
      const first = d.get(n.id)!.children[0];
      if (!first) return;
      const need = cols - d.get(n.id)!.children.length;
      for (let i = 0; i < need; i++) duplicateInto(d, first);
    });
  const addBar = (b: (typeof BARS)[number] | { name: string; h: number; at: 'top' | 'bottom' }) =>
    st.edit((d) => {
      const f = d.get(n.id)!;
      // a bar at the bottom is a bottom bar, whatever height it borrowed; and it gets its own name
      const role = b.at === 'bottom' && /top bar|header/i.test(b.name) ? 'Bottom bar' : b.at === 'top' && /bottom bar|footer/i.test(b.name) ? 'Top bar' : b.name;
      const bar = makeNode('FRAME', n.id, { x: 0, y: b.at === 'top' ? 0 : f.h - b.h, w: f.w, h: b.h }, { name: uniqueAmong(d.doc, n.id, role) });
      bar.fills = [solid('#FFFFFF')];
      if (f.layout === 'V') bar.sizeH = 'FILL';
      d.add(bar, b.at === 'top' && f.layout !== 'NONE' ? 0 : undefined);
      return bar.id;
    });

  return (
    <Section title="Fit">
      <div className="text-[11px] leading-relaxed text-[#b3b3b3]">
        {Math.round(n.w * 100) / 100} wide − padding {padV}×2 = <span className="text-white">{Math.round(r.inner * 100) / 100}</span> inside
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <NumField label="W" title="Item width" value={itemW} min={1} onChange={(v) => setItem(v)} />
        <NumField label="G" title="Gap" value={gapV} min={0} onChange={(v) => setGap(v)} />
        <NumField label="P" title="Padding (each side)" value={padV} min={0} onChange={(v) => setPad(v)} />
      </div>
      <div className="rounded-[5px] bg-[#232323] px-2 py-1.5 text-[11.5px]">
        <span className="font-semibold text-white">{r.perRow}</span> fit across
        {r.perRow > 0 && <span className="text-[#9a9a9a]"> · {Math.round(r.leftover * 100) / 100}px left over</span>}
      </div>
      <Sub>Items per row → width</Sub>
      <div className="flex flex-wrap gap-1">
        {r.forN.map((x) => (
          <Chip key={x.n} good={x.onGrid ? true : x.whole ? undefined : false} title={`${x.n} per row with gap ${gapV}: each ${x.itemW}px${x.whole ? '' : ' (not a whole pixel)'}\nClick to arrange the children this way`} onClick={() => (setWant(x.n), kids.length && arrange(x.n))}>
            {x.n}×<span className="font-semibold">{x.itemW}</span>
          </Chip>
        ))}
      </div>
      <Sub
        right={
          <select className="rounded bg-[#383838] px-1 text-[11px] text-white" value={want} onChange={(e) => setWant(+e.target.value)} onKeyDown={(e) => e.stopPropagation()}>
            {[2, 3, 4, 5, 6].map((k) => (
              <option key={k} value={k}>
                {k} per row
              </option>
            ))}
          </select>
        }
      >
        On-grid options
      </Sub>
      {r.fixes.length === 0 ? (
        <div className="text-[11px] text-[#8c8c8c]">No gap / padding on the {g.base}px grid gives whole widths here.</div>
      ) : (
        r.fixes.map((f) => (
          <button key={f.label} className="flex h-7 items-center justify-between rounded-[5px] bg-[#383838] px-2 text-left text-[11px] text-white hover:bg-[#444]" title="Apply: arrange the children in this grid" onClick={() => (setGap(f.gap), setPad(f.pad), kids.length && arrange(want, f.gap, f.pad))}>
            <span>
              gap {f.gap} · pad {f.pad}
            </span>
            <span className="text-[#7BE0A6]">
              {want} × {f.itemW}
            </span>
          </button>
        ))
      )}
      {kids.length > 0 && kids.length < want && (
        <SmallBtn onClick={() => fillRow(want)}>Repeat “{kids[0].name}” to {want}</SmallBtn>
      )}
      <Sub>Add a bar</Sub>
      <div className="flex flex-wrap gap-1">
        {usedHeights.map((u) => (
          <Chip key={`u${u.v}`} good title={`Same height as ${u.names.join(', ')} in this file`} onClick={() => addBar({ name: u.names[0], h: u.v, at: /tab|bottom|navigation bar/i.test(u.names[0]) ? 'bottom' : 'top' })}>
            {u.names[0]} {u.v}
          </Chip>
        ))}
        {BARS.map((b) => (
          <Chip key={b.label} title={`${b.label}: ${b.h}px at the ${b.at}`} onClick={() => addBar(b)}>
            {b.label} <span className="opacity-60">{b.h}</span>
          </Chip>
        ))}
      </div>
    </Section>
  );
}

function duplicateInto(d: Draft, id: string) {
  const n = d.get(id)!;
  const copy = JSON.parse(JSON.stringify(n)) as BNode;
  const clone = (src: BNode, parent: string): string => {
    const nid = uid();
    const c: BNode = { ...JSON.parse(JSON.stringify(src)), id: nid, parent };
    d.doc.nodes[nid] = c;
    c.children = src.children.map((k) => clone(d.get(k)!, nid));
    return nid;
  };
  const nid = clone(copy, n.parent);
  d.kids(n.parent).push(nid);
}

/* ---------- Check ---------- */

function CheckTab({ ctx, issues }: { ctx: EditorCtx; issues: Issue[] }) {
  const st = ctx.store;
  const [open, setOpen] = useState<IssueKind | null>(null);
  const groups = (Object.keys(ISSUE_TITLE) as IssueKind[]).map((k) => ({ k, list: issues.filter((i) => i.kind === k) })).filter((g) => g.list.length);
  const apply = (list: Issue[]) =>
    st.edit((d) => {
      for (const i of list) {
        if (!d.get(i.id)) continue;
        if (i.remove) d.remove(i.id);
        else if (i.rename) d.mut(i.id).name = uniqueAmong(d.doc, d.get(i.id)!.parent, i.rename, i.id);
        else if (i.patch) setProps(d, i.id, i.patch);
      }
    });
  const show = (id: string) => {
    st.setSelection([id]);
    fitBox(ctx, absBox(st.docRef.current, id), 2);
  };
  if (!groups.length)
    return (
      <div className="px-4 py-6 text-[12px] leading-relaxed text-[#b3b3b3]">
        <div className="mb-1 text-[13px] font-semibold text-white">All clear ✓</div>
        Spacing and edges are on the 4/8 grid, colours and spacing are consistent, text passes contrast, and every layer has a name.
      </div>
    );
  return (
    <div>
      <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: C.line }}>
        <span className="text-[12px] font-semibold">
          {issues.length} thing{issues.length === 1 ? '' : 's'} to check
        </span>
        <button className="h-7 rounded-[5px] bg-[#0D99FF] px-2.5 text-[11px] font-medium" onClick={() => apply(issues.filter((i) => i.kind !== 'hidden' && i.kind !== 'empty'))} title="Fix everything except deleting hidden or empty layers">
          Fix all
        </button>
      </div>
      {groups.map(({ k, list }) => (
        <div key={k} className="border-b" style={{ borderColor: C.line }}>
          <div className="flex h-10 items-center gap-2 px-4">
            <button className="flex flex-1 items-center gap-2 text-left text-[12px] font-semibold" onClick={() => setOpen(open === k ? null : k)}>
              <span className="w-3 text-[9px] text-[#b3b3b3]">{open === k ? '▼' : '▶'}</span>
              {ISSUE_TITLE[k]}
              <span className="rounded-full bg-[#383838] px-1.5 text-[10.5px] font-medium text-[#b3b3b3]">{list.length}</span>
            </button>
            <button className="h-6 rounded-[5px] border px-2 text-[10.5px] hover:bg-[#3a3a3a]" style={{ borderColor: C.line }} onClick={() => apply(list)}>
              Fix {list.length > 1 ? 'all' : ''}
            </button>
          </div>
          {open === k && (
            <div className="pb-2">
              {list.map((i, n) => (
                <div key={`${i.id}${n}`} className="group flex items-start gap-2 px-4 py-1.5 hover:bg-[#333]" onMouseEnter={() => st.setLayerHover(i.id)} onMouseLeave={() => st.setLayerHover(null)}>
                  <button className="min-w-0 flex-1 text-left" onClick={() => show(i.id)} title="Select and zoom to it">
                    <div className="truncate text-[11.5px] text-white">{st.doc.nodes[i.id]?.name}</div>
                    <div className="text-[11px] leading-snug text-[#9a9a9a]">{i.msg}</div>
                  </button>
                  {i.fix && (
                    <button className="mt-0.5 shrink-0 rounded-[5px] bg-[#383838] px-2 py-1 text-[10.5px] text-white hover:bg-[#0D99FF]" onClick={() => apply([i])}>
                      {i.fix}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** The spacing values this file uses most, one click away — no need to remember what the other card had. */
function UsedSpacing({ ctx, label, onPick }: { ctx: EditorCtx; label: string; onPick: (v: number) => void }) {
  const doc = ctx.store.doc;
  const g = gridOf(doc);
  const top = useMemo(() => spacingStats(doc).filter((x) => onGrid(x.v, g.base) && x.v <= 96).slice(0, 7).sort((a, b) => a.v - b.v), [doc, g.base]);
  if (!top.length) return null;
  return (
    <div className="-mt-1 flex flex-wrap items-center gap-1">
      <span className="mr-0.5 text-[10px] text-[#8c8c8c]">Used:</span>
      {top.map((x) => (
        <button key={x.v} className="h-5 rounded px-1.5 text-[10.5px] tabular-nums text-[#7BE0A6] hover:bg-[rgba(20,174,92,0.2)]" title={`${label} ${x.v} — used ${x.count}× (${x.where.join(', ')})`} onClick={() => onPick(x.v)}>
          {x.v}
        </button>
      ))}
    </div>
  );
}


/* ---------- realistic content ---------- */

/** Fill every text layer in the selection with believable content; "Auto" reads what each one says now. */
function ContentSection({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const st = ctx.store;
  const doc = st.doc;
  const texts = useMemo(() => {
    const out: string[] = [];
    const walk = (id: string) => {
      const n = doc.nodes[id];
      if (!n || !n.visible) return;
      if (n.type === 'TEXT') out.push(id);
      n.children.forEach(walk);
    };
    nodes.forEach((n) => walk(n.id));
    return out;
  }, [nodes, doc]);
  const [ds, setDs] = useState('auto');
  if (!texts.length) return null;
  const fill = () => {
    const counters = new Map<string, number>();
    st.edit((d) =>
      texts.forEach((id) => {
        const n = d.get(id)!;
        const kind = ds === 'auto' ? guessDataset(n.text ?? '', n.name) : ds;
        const set = DATASETS.find((x) => x.id === kind) ?? DATASETS[0];
        const i = counters.get(kind) ?? 0;
        counters.set(kind, i + 1);
        const text = set.make(i);
        const patch: Partial<BNode> = { text };
        // price moves read green or red, like a market screen
        if (kind === 'change') patch.fills = n.fills.map((f, k) => (k === n.fills.length - 1 ? { ...f, type: 'SOLID' as const, color: text.startsWith('+') ? '#0A8F45' : '#D92D20' } : f));
        if (n.name === 'Text' || n.name === (n.text ?? '').slice(0, 60)) patch.name = text.slice(0, 60);
        setProps(d, id, patch);
      }),
    );
    ctx.toast(`Filled ${texts.length} text layer${texts.length === 1 ? '' : 's'}`);
  };
  return (
    <Section title="Content">
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Select
          value={ds}
          options={[{ value: 'auto', label: 'Auto — match each layer' }, ...DATASETS.map((d) => ({ value: d.id, label: d.label }))]}
          onChange={setDs}
          width="100%"
        />
        <button className="h-7 rounded-[5px] bg-[#0D99FF] px-2.5 text-[11px] font-medium" onClick={fill}>
          Fill {texts.length}
        </button>
      </div>
      <div className="text-[10.5px] leading-snug text-[#8c8c8c]">Names, ₹ prices, dates, NSE symbols, % moves (coloured), headlines — each copy gets a different value.</div>
    </Section>
  );
}


/* ---------- nothing selected: local variables & styles, like Figma's page view ---------- */

function LocalVariables({ ctx }: { ctx: EditorCtx }) {
  const store = ctx.store.doc.variables;
  const open = (kits = false) => window.dispatchEvent(new CustomEvent('board:variables', { detail: { kits } }));
  return (
    <Section title="Local variables" actions={<IconBtn title="Open variables (⌥5)" onClick={() => open()}><Hexagon size={14} /></IconBtn>}>
      {store?.vars.length ? (
        <>
          {store.collections.map((c) => (
            <button key={c.id} className="flex h-7 items-center rounded px-1 text-left text-[11.5px] hover:bg-[#333]" onClick={() => open()}>
              {c.name}
              <span className="ml-auto text-[10.5px] text-[#8c8c8c]">
                {store.vars.filter((v) => v.collection === c.id).length} · {c.modes.map((m) => m.name).join(' / ')}
              </span>
            </button>
          ))}
        </>
      ) : (
        <div className="text-[11px] leading-relaxed text-[#8c8c8c]">
          No variables yet.{' '}
          <button className="text-[#7CC4FF] hover:underline" onClick={() => open(true)}>
            Start from a kit
          </button>{' '}
          or{' '}
          <button className="text-[#7CC4FF] hover:underline" onClick={() => open()}>
            create your own
          </button>
          .
        </div>
      )}
    </Section>
  );
}

function LocalStyles({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const sys = st.doc.system;
  if (!sys) return null;
  const editStyle = (id: string, patch: Record<string, number>) =>
    st.edit((d) => {
      const s2 = JSON.parse(JSON.stringify(d.doc.system));
      Object.assign(s2.text.find((t: { id: string }) => t.id === id), patch);
      d.doc.system = s2;
    });
  const groups = [...new Set(sys.text.map((t) => t.group))];
  return (
    <Section title="Styles">
      <Sub>Text styles</Sub>
      {groups.map((g) => (
        <div key={g}>
          <div className="px-1 pb-0.5 pt-1 text-[10.5px] text-[#8c8c8c]">{g}</div>
          {sys.text
            .filter((t) => t.group === g)
            .map((t) => {
              const fv = t.fontVar ? st.doc.variables?.vars.find((v) => v.id === t.fontVar) : undefined;
              return (
                <div key={t.id} className="flex h-8 items-center gap-2 rounded px-1 hover:bg-[#333]" title={`${t.fontFamily}${fv ? ` (from ${fv.name})` : ''} · ${t.fontWeight}`}>
                  <span className="w-6 text-[15px] leading-none" style={{ fontFamily: t.fontFamily, fontWeight: t.fontWeight }}>
                    Ag
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11.5px]">{t.name}</span>
                  <input className="w-8 rounded bg-transparent text-right text-[11px] text-[#9a9a9a] outline-none focus:bg-[#2c2c2c] focus:text-white" defaultValue={t.fontSize} key={`s${t.fontSize}`} title="Size — every text using this style updates" onKeyDown={(e) => (e.stopPropagation(), e.key === 'Enter' && e.currentTarget.blur())} onBlur={(e) => { const v = parseFloat(e.currentTarget.value); if (v > 0 && v !== t.fontSize) editStyle(t.id, { fontSize: v }); }} />
                  <span className="text-[11px] text-[#666]">/</span>
                  <input className="w-8 rounded bg-transparent text-[11px] text-[#9a9a9a] outline-none focus:bg-[#2c2c2c] focus:text-white" defaultValue={t.lineHeight} key={`l${t.lineHeight}`} title="Line height" onKeyDown={(e) => (e.stopPropagation(), e.key === 'Enter' && e.currentTarget.blur())} onBlur={(e) => { const v = parseFloat(e.currentTarget.value); if (v > 0 && v !== t.lineHeight) editStyle(t.id, { lineHeight: v }); }} />
                </div>
              );
            })}
        </div>
      ))}
      <Sub>Effect styles</Sub>
      {sys.effects.map((e) => (
        <div key={e.id} className="flex h-8 items-center gap-2 px-1 text-[11.5px]">
          <span className="size-4 rounded-[4px] bg-white" style={{ boxShadow: e.effects.map((x) => `${x.x / 2}px ${x.y / 2}px ${x.blur / 2}px ${x.spread / 2}px rgba(0,0,0,${Math.min(0.6, x.opacity * 2)})`).join(', ') }} />
          {e.name}
        </div>
      ))}
    </Section>
  );
}
