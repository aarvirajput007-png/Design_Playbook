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
  Anchor,
  ArrowLeftRight,
  GitBranch,
  Layers,
  Repeat,
  SquareX,
  ToggleLeft,
  Undo2,
  Variable,
  ArrowLeft,
  ArrowUp,
  Ban,
  Check,
  Clapperboard,
  Clock,
  Globe,
  History,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ACTIONS, fitBox, keyLabel, runAction, type EditorCtx } from './actions';
import { absBox, resizeChildrenProportionally, addAutoLayout, ancestors, bindProp, childrenOf, inAutoLayout, mainOf, makeNode, propsOf, setProps, solid, uid, variantName, variantProps, type Draft, descendants } from './doc';
import { FRAME_PRESETS } from './presets';
import { DATASETS, guessDataset } from './content';
import { ToolsSection } from './Tools';
import { EffectPicker, TextStylePicker } from './SystemPanel';
import { ComponentChooser, InstanceProps, ListBox, PropsSection, VariantValueField, assetKey } from './ComponentProps';
import { BindNum, ModeTags, SelectionColors, StringVar, VarPill, VisibilityVar, bindVar, paintVarPicker } from './Bind';
import { VariablePicker } from './VarPicker';
import { ACTION_KINDS, BRANCH_GROUPS, DIRECTIONS, MENU_GROUPS, TRANSITIONS, TRIGGER_SHORT, actionOfKind, animated, conditionExpr, evalExpr, exprVars, instant, kindOf, newInteraction, protoMode, protoUI, reactionsOf, summary, useProtoUI, type ActionGroup, type ActionKind } from './proto';
import { ColourValueField, CurveEditor, DeviceSettings, DurationField, EasingField, ExprField, Floating, FlowHeadingActions, FlowRow, OverlayFields, PMenu, TriggerField, VarTargetField } from './ProtoControls';
import { screensOf } from './Player';
import type { BPage, BoardDoc, ComponentProp, PAction, PropValue, Reaction, Transition, TriggerType } from './types';
import { isColor as isColorValue, type VarValue } from './vars';
import { fits } from './vars';
import { ISSUE_TITLE, UNIT, fit, gridOf, lint, onGrid, sizeStats, spacingStats, uniqueAmong, type Issue, type IssueKind } from './spacing';
import { BAR_GROUPS, barsInFile, buildBar, type BarSpec } from './bars';
import { HexCombo, PaintPopover, pageSwatches, type ContrastInfo, type LibraryColor } from './ColorPicker';
import { siAndroid, siApple } from 'simple-icons';
import { fxUI } from './fxui';
import { download, exportNode } from './exporter';
import { fileToDataUrl } from './Canvas';
import { AddBtn, C, HexField, IconBtn, NumField, RemoveBtn, Section, Seg, SegBtn, Select, Sub, Swatch, TextField } from './ui';
import { gradientCss, smoothShadowLayers } from './render';
import { isFrameish, stopsOf, type Align, type GridTrack, type BNode, type Effect, type LayoutGuide, type Paint, type Sizing } from './types';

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
  // the canvas draws prototype connections while the Prototype tab is open, like Figma
  useEffect(() => {
    protoMode.set(tab === 'prototype');
    return () => protoMode.set(false);
  }, [tab]);
  // ⇧E and the canvas can ask for a tab
  const pui = useProtoUI();
  useEffect(() => {
    if (pui.tab) setTab(pui.tab);
  }, [pui.tab, pui.tabSeq]);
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
        {nodes.length === 1 && <MinMaxRow ctx={ctx} n={n} />}
        {nodes.length === 1 && <ChildFlow ctx={ctx} n={n} />}
        {frame && frame.layout !== 'NONE' && <AutoLayoutControls ctx={ctx} n={frame} />}
        {nodes.some(isFrameish) && (
          <label className="flex items-center gap-2 text-[11px] text-[#e6e6e6]">
            <input type="checkbox" checked={n.clip} onChange={(e) => ap.set({ clip: e.target.checked })} /> Clip content
          </label>
        )}
        {nodes.length === 1 && !n.mainRef && n.type !== 'SECTION' && (
          <div className="flex items-center gap-2 text-[11px] text-[#e6e6e6]">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={!!n.mask} onChange={() => runAction(ctx, 'lay.mask')} /> Use as mask
            </label>
            {n.mask && (
              <Select
                value={n.maskType ?? 'ALPHA'}
                options={[
                  { value: 'ALPHA', label: 'Alpha' },
                  { value: 'VECTOR', label: 'Vector' },
                  { value: 'LUMINANCE', label: 'Luminance' },
                ]}
                onChange={(v) => ap.set({ maskType: v })}
                width={110}
              />
            )}
          </div>
        )}
      </Section>

      <Section
        title="Appearance"
        actions={
          <>
            <IconBtn title={lbl('lay.hide')} onClick={() => runAction(ctx, 'lay.hide')}>
              {n.visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </IconBtn>
            <BlendMenu value={n.blend ?? ''} container={isFrameish(n) || n.type === 'GROUP' || n.type === 'SECTION'} onChange={(v) => ap.set({ blend: v === 'normal' || v === 'pass-through' ? undefined : v })} />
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

/** Figma's blend modes, in its groups (Pass through is offered on frames and groups). */
export const BLEND_GROUPS: { id: string; label: string }[][] = [
  [{ id: 'pass-through', label: 'Pass through' }, { id: 'normal', label: 'Normal' }],
  [{ id: 'darken', label: 'Darken' }, { id: 'multiply', label: 'Multiply' }, { id: 'plus-darker', label: 'Plus darker' }, { id: 'color-burn', label: 'Color burn' }],
  [{ id: 'lighten', label: 'Lighten' }, { id: 'screen', label: 'Screen' }, { id: 'plus-lighter', label: 'Plus lighter' }, { id: 'color-dodge', label: 'Color dodge' }],
  [{ id: 'overlay', label: 'Overlay' }, { id: 'soft-light', label: 'Soft light' }, { id: 'hard-light', label: 'Hard light' }],
  [{ id: 'difference', label: 'Difference' }, { id: 'exclusion', label: 'Exclusion' }],
  [{ id: 'hue', label: 'Hue' }, { id: 'saturation', label: 'Saturation' }, { id: 'color', label: 'Color' }, { id: 'luminosity', label: 'Luminosity' }],
];
function BlendMenu({ value, onChange, container }: { value: string; onChange: (v: string) => void; container?: boolean }) {
  const [open, setOpen] = useState(false);
  const cur = value || (container ? 'pass-through' : 'normal');
  return (
    <div className="relative">
      <IconBtn title="Blend mode" active={cur !== 'normal' && cur !== 'pass-through'} onClick={() => setOpen((o) => !o)}>
        <Droplet size={14} />
      </IconBtn>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div data-blend-menu className="absolute right-0 top-8 z-50 max-h-[420px] w-[170px] overflow-y-auto rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40">
            {BLEND_GROUPS.map((g, gi) => (
              <div key={gi} className={gi ? 'mt-1 border-t border-white/10 pt-1' : ''}>
                {g
                  .filter((b) => b.id !== 'pass-through' || container)
                  .map((b) => (
                    <button
                      key={b.id}
                      className="flex h-7 w-full items-center gap-2 px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
                      onClick={() => {
                        setOpen(false);
                        onChange(b.id);
                      }}
                    >
                      <span className="w-3">{b.id === cur ? '✓' : ''}</span>
                      {b.label}
                    </button>
                  ))}
              </div>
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

/** Figma's component control in the panel header: ❖ creates a component (⌥⌘K); the chevron opens the other
 *  ways to make one. Main components get "Combine as variants" instead. */
function ComponentMenu({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const [open, setOpen] = useState(false);
  const many = nodes.length > 1;
  const allMains = nodes.every((x) => x.type === 'COMPONENT');
  const items: { id: string; label: string; keys?: string; disabled?: boolean; icon: ReactNode }[] = allMains
    ? [{ id: 'cmp.variants', label: 'Combine as variants', icon: <LayoutGrid size={12} /> }]
    : [
        { id: 'cmp.create', label: 'Create component', keys: keyLabel('mod+alt+KeyK'), icon: <Component size={12} /> },
        { id: 'cmp.createMany', label: 'Create multiple components', disabled: !many, icon: <Component size={12} /> },
        { id: 'cmp.set', label: 'Create component set', icon: <LayoutGrid size={12} /> },
      ];
  const primary = items[0];
  return (
    <div className="relative flex items-center">
      <IconBtn title={`${primary.label}${primary.keys ? ` (${primary.keys})` : ''}`} onClick={() => runAction(ctx, primary.id)}>
        <Component size={14} />
      </IconBtn>
      <button
        className="grid h-6 w-3.5 place-items-center rounded text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white"
        style={open ? { background: '#0D99FF', color: '#fff' } : undefined}
        aria-label="Component options"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <ChevronDown size={11} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-7 z-50 w-[236px] rounded-lg bg-[#1E1E1E] py-1.5 text-[12px] font-normal shadow-2xl ring-1 ring-black/40">
            {items.map((it) => (
              <button
                key={it.id}
                role="menuitem"
                disabled={it.disabled}
                className="flex h-7 w-full items-center gap-2 px-3 text-left text-white hover:bg-[#0D99FF] disabled:text-[#7a7a7a] disabled:hover:bg-transparent"
                onClick={() => {
                  setOpen(false);
                  runAction(ctx, it.id);
                }}
              >
                <span className="grid w-4 place-items-center">{it.icon}</span>
                <span className="flex-1">{it.label}</span>
                {it.keys && <span className="text-[11px] text-[#b3b3b3]">{it.keys}</span>}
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
          ap.live((d, x) => {
            const patch: Partial<BNode> = { [axis]: v };
            if (x[key] !== 'FIXED') (patch as Record<string, unknown>)[key] = 'FIXED';
            if (x.type === 'TEXT' && axis === 'w' && x.sizeV !== 'FIXED') patch.sizeV = 'HUG';
            // constrain proportions keeps the other side in step
            const k = x[axis] > 0 ? v / x[axis] : 1;
            if (x.lockRatio && x[axis] > 0) {
              if (axis === 'w') patch.h = x.h * k;
              else patch.w = x.w * k;
            }
            // a group has no size of its own: typing one scales its children, as dragging a corner does
            if (x.type === 'GROUP' && x[axis] > 0) resizeChildrenProportionally(d, x.id, axis === 'w' || x.lockRatio ? k : 1, axis === 'h' || x.lockRatio ? k : 1);
            setProps(d, x.id, patch);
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
            {/* Figma: min / max live in the size field's menu */}
            <div className="my-1 border-t" style={{ borderColor: C.line }} />
            {(['min', 'max'] as const).map((kind) => {
              const k = (kind + (axis === 'w' ? 'W' : 'H')) as 'minW' | 'maxW' | 'minH' | 'maxH';
              const has = n[k] != null;
              return (
                <button
                  key={k}
                  className="flex h-7 w-full items-center gap-2 px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
                  onClick={() => {
                    setMenu(false);
                    ap.set((x) => ({ [k]: has ? undefined : Math.round(x[axis]) }) as Partial<BNode>);
                  }}
                >
                  <span className="w-3" />
                  {has ? 'Remove' : 'Add'} {kind} {axis === 'w' ? 'width' : 'height'}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/** The min / max sizes a layer has, each editable and removable (Figma shows them under W / H). */
function MinMaxRow({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const ap = useApply(ctx, [n.id]);
  const keys = (['minW', 'maxW', 'minH', 'maxH'] as const).filter((k) => n[k] != null);
  if (!keys.length) return null;
  const label: Record<(typeof keys)[number], string> = { minW: 'Min W', maxW: 'Max W', minH: 'Min H', maxH: 'Max H' };
  return (
    <div className="grid grid-cols-2 gap-2">
      {keys.map((k) => (
        <NumField key={k} label={label[k]} value={n[k]!} min={0} onChange={(v) => ap.setLive({ [k]: v } as Partial<BNode>)} onCommit={ap.commit} right={<RemoveBtn title={`Remove ${label[k].toLowerCase()}`} onClick={() => ap.set({ [k]: undefined } as Partial<BNode>)} />} />
      ))}
    </div>
  );
}

/** How this child sits in its auto-layout parent beyond Fill / Hug / Fixed: its own alignment and whether it shrinks. */
/** Grid track sizes typed the way designers say them: "100 1fr 2fr", "hug 1fr". Empty means equal shares. */
function TrackField({ label, tracks, count, onChange }: { label: string; tracks?: GridTrack[]; count: number; onChange: (t: GridTrack[] | undefined) => void }) {
  const text = (tracks?.length ? tracks : Array.from({ length: count }, () => ({ type: 'FLEX' as const, value: 1 }))).map((t) => (t.type === 'FIXED' ? `${t.value}` : t.type === 'HUG' ? 'hug' : `${t.value}fr`)).join(' ');
  const [v, setV] = useState(text);
  useEffect(() => setV(text), [text]);
  const commit = () => {
    const parts = v.trim().split(/[\s,]+/).filter(Boolean);
    const parsed: GridTrack[] = [];
    for (const p of parts) {
      const m = p.match(/^(\d*\.?\d+)(px|fr)?$/i);
      if (/^(hug|auto)$/i.test(p)) parsed.push({ type: 'HUG', value: 0 });
      else if (m) parsed.push(m[2]?.toLowerCase() === 'fr' ? { type: 'FLEX', value: parseFloat(m[1]) } : { type: 'FIXED', value: parseFloat(m[1]) });
      else return setV(text);
    }
    if (!parsed.length) return setV(text);
    onChange(parsed.every((t) => t.type === 'FLEX' && t.value === 1) && !tracks?.length ? (parsed.length === count ? undefined : parsed) : parsed);
  };
  return (
    <label data-tracks={label} className="grid grid-cols-[56px_1fr] items-center gap-2 text-[11px] text-[#b3b3b3]" title="Sizes for each track: a number is fixed px, 1fr / 2fr share what is left, hug fits the content">
      <span>{label}</span>
      <input className="h-7 rounded-[5px] border border-transparent bg-[#383838] px-2 text-[11px] text-white outline-none hover:border-[#4a4a4a] focus:border-[#0D99FF]" value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setV(text); }} />
    </label>
  );
}

function ChildFlow({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const ap = useApply(ctx, [n.id]);
  const parent = ctx.store.doc.nodes[n.parent];
  // a child of a frame without auto layout (or placed absolutely): Figma's constraints
  if (parent && isFrameish(parent) && (parent.layout === 'NONE' || n.absolute)) {
    const c = n.constraints ?? { h: 'MIN' as const, v: 'MIN' as const };
    const setC = (patch: Partial<NonNullable<BNode['constraints']>>) => {
      const next = { ...c, ...patch };
      ap.set({ constraints: next.h === 'MIN' && next.v === 'MIN' ? undefined : next });
    };
    return (
      <div data-constraints className="proto-row grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
        <span>Horizontal</span>
        <Select value={c.h} options={[{ value: 'MIN', label: 'Left' }, { value: 'MAX', label: 'Right' }, { value: 'STRETCH', label: 'Left & right' }, { value: 'CENTER', label: 'Center' }, { value: 'SCALE', label: 'Scale' }]} onChange={(v) => setC({ h: v })} />
        <span>Vertical</span>
        <Select value={c.v} options={[{ value: 'MIN', label: 'Top' }, { value: 'MAX', label: 'Bottom' }, { value: 'STRETCH', label: 'Top & bottom' }, { value: 'CENTER', label: 'Center' }, { value: 'SCALE', label: 'Scale' }]} onChange={(v) => setC({ v: v })} />
      </div>
    );
  }
  // a grid child: how many columns and rows it spans
  if (parent && parent.layout === 'GRID' && !n.absolute) {
    return (
      <div data-grid-span className="grid grid-cols-2 gap-1.5">
        <NumField label="↔" title="Column span" value={n.gridColSpan ?? 1} min={1} max={48} decimals={0} onChange={(v) => ap.set({ gridColSpan: Math.round(v) > 1 ? Math.round(v) : undefined })} />
        <NumField label="↕" title="Row span" value={n.gridRowSpan ?? 1} min={1} max={48} decimals={0} onChange={(v) => ap.set({ gridRowSpan: Math.round(v) > 1 ? Math.round(v) : undefined })} />
      </div>
    );
  }
  if (!parent || parent.layout === 'NONE' || parent.layout === 'GRID' || n.absolute) return null;
  const hz = parent.layout === 'H';
  const mainHug = hz ? n.sizeH === 'HUG' : n.sizeV === 'HUG';
  return (
    <div className="proto-row grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
      <span>Align self</span>
      <Select
        value={n.alignSelf ?? 'AUTO'}
        options={[
          { value: 'AUTO', label: 'Auto (parent)' },
          { value: 'MIN', label: hz ? 'Top' : 'Left' },
          { value: 'CENTER', label: 'Center' },
          { value: 'MAX', label: hz ? 'Bottom' : 'Right' },
        ]}
        onChange={(v) => ap.set({ alignSelf: v === 'AUTO' ? undefined : (v as BNode['alignSelf']) })}
      />
      {mainHug && (
        <label className="col-span-2 flex items-center gap-2" title="Gives up space when the parent runs out of room, down to its min width (CSS flex-shrink; Figma has no equivalent — it travels in the paste's plugin data)">
          <input type="checkbox" checked={!!n.shrink} onChange={(e) => ap.set({ shrink: e.target.checked || undefined })} /> Shrink to fit
        </label>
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
              <TrackField label="Columns" tracks={n.gridColSizes} count={n.gridCols ?? 2} onChange={(t) => ap.set({ gridColSizes: t, gridCols: t?.length ?? n.gridCols })} />
              <TrackField label="Rows" tracks={n.gridRowSizes} count={n.gridRows ?? 1} onChange={(t) => ap.set({ gridRowSizes: t, ...(t ? { gridRows: t.length } : {}) })} />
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
    // Figma: any layers can become a component; mains get "Combine as variants"; layers inside an instance can't
    const canMake = !nodes.some((x) => !!x.mainRef || x.type === 'COMPONENT_SET' || x.type === 'SECTION');
    const allComponents = nodes.every((x) => x.type === 'COMPONENT');
    const anyInstance = nodes.some((x) => x.type === 'INSTANCE');
    return (
      <div className="border-b px-4 py-3" style={{ borderColor: C.line }}>
        <div className="flex items-center gap-1.5 text-[13px] font-semibold">
          <span className="flex-1">{nodes.length} selected</span>
          <IconBtn title="Copy CSS" onClick={() => runAction(ctx, 'edit.copyCss')}>
            <Code2 size={14} />
          </IconBtn>
          {canMake && <ComponentMenu ctx={ctx} nodes={nodes} />}
        </div>
        {canMake && allComponents && (
          <button className="mt-2 h-7 w-full rounded-[5px] border text-[11px] text-white hover:bg-[#3a3a3a]" style={{ borderColor: C.line }} onClick={() => runAction(ctx, 'cmp.variants')}>
            Combine as variants
          </button>
        )}
        {anyInstance && (
          <div className="mt-2 flex flex-wrap gap-1">
            <SmallBtn onClick={() => runAction(ctx, 'cmp.detach')}>Detach instances</SmallBtn>
          </div>
        )}
      </div>
    );
  }
  return <SingleHeader ctx={ctx} n={n} nodes={nodes} />;
}

/** A small "⋯" menu, the way Figma tucks the rarer component commands away. */
function MoreMenu({ items }: { items: { label: string; keys?: string; disabled?: boolean; run: () => void }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <IconBtn title="More" onClick={() => setOpen((o) => !o)}>
        <span className="text-[14px] leading-none tracking-wider">•••</span>
      </IconBtn>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-7 z-50 w-[224px] rounded-lg bg-[#1E1E1E] py-1.5 text-[12px] font-normal shadow-2xl ring-1 ring-black/40">
            {items.map((it) => (
              <button
                key={it.label}
                role="menuitem"
                disabled={it.disabled}
                className="flex h-7 w-full items-center gap-2 px-3 text-left text-white hover:bg-[#0D99FF] disabled:text-[#7a7a7a] disabled:hover:bg-transparent"
                onClick={() => {
                  setOpen(false);
                  it.run();
                }}
              >
                <span className="flex-1">{it.label}</span>
                {it.keys && <span className="text-[11px] text-[#b3b3b3]">{it.keys}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Figma's "Swap instance": the file's components (a set as one asset), searchable, grid or list. */
function SwapInstance({ ctx, n, anchor, close }: { ctx: EditorCtx; n: BNode; anchor: { x: number; y: number }; close: () => void }) {
  const st = ctx.store;
  const doc = st.doc;
  const current = n.componentId ? doc.nodes[n.componentId] : null;
  // a component can't hold an instance of itself
  const exclude = ancestors(doc, n.id)
    .map((a) => doc.nodes[a])
    .filter((a) => a && (a.type === 'COMPONENT' || a.type === 'COMPONENT_SET'))
    .map((a) => assetKey(doc, a.id) ?? a.id);
  // a nested instance bound to an instance-swap property offers that property's preferred instances first
  const ref = n.mainRef ? doc.nodes[n.mainRef] : null;
  const swapProp = ref?.propRefs?.swap ? propsOf(doc, mainOf(doc, ref.id) ?? '').find((p) => p.id === ref.propRefs!.swap) : undefined;
  return (
    <ComponentChooser
      doc={doc}
      title="Swap instance"
      anchor={anchor}
      close={close}
      exclude={exclude}
      current={assetKey(doc, n.componentId)}
      preferred={swapProp?.preferred}
      onPick={(c) => {
        // a set swaps to the variant whose values match the current ones, else its default
        const set = doc.nodes[c.key]?.type === 'COMPONENT_SET' ? doc.nodes[c.key] : null;
        const target = set
          ? (set.children.find((v) => {
              const want = current ? variantProps(current.name) : {};
              return Object.entries(want).every(([k, val]) => variantProps(doc.nodes[v]?.name ?? '')[k] === val);
            }) ?? c.target)
          : c.target;
        st.edit((d) => setProps(d, n.id, { componentId: target, name: c.name }));
        close();
      }}
    />
  );
}

/** Inside a main component: which property this layer's visibility / text / nested instance follows (Figma's ◇ buttons). */
function PropBindings({ ctx, n, mainId }: { ctx: EditorCtx; n: BNode; mainId: string }) {
  const st = ctx.store;
  const doc = st.doc;
  const props = propsOf(doc, mainId);
  const fields: { field: 'visible' | 'text' | 'swap' | 'slot'; label: string; type: ComponentProp['type'] }[] = [
    { field: 'visible', label: 'Visible', type: 'BOOLEAN' },
    ...(n.type === 'TEXT' ? [{ field: 'text' as const, label: 'Text', type: 'TEXT' as const }] : []),
    ...(n.type === 'INSTANCE' ? [{ field: 'swap' as const, label: 'Instance', type: 'INSTANCE_SWAP' as const }] : []),
    // a frame inside the main can be a slot: each instance fills it with its own content
    ...(n.type === 'FRAME' ? [{ field: 'slot' as const, label: 'Slot', type: 'SLOT' as const }] : []),
  ];
  return (
    <div className="mt-2 flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-[11px] text-[#8c8c8c]">
        <Diamond size={10} /> Component properties
      </div>
      {fields.map((f) => (
        <div key={f.field} className="proto-row grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
          <span>{f.label}</span>
          <Select
            value={n.propRefs?.[f.field] ?? ''}
            options={[{ value: '', label: '—' }, ...props.filter((p) => p.type === f.type).map((p) => ({ value: p.id, label: p.name })), { value: 'new', label: '+ Create property' }]}
            onChange={(v) => st.edit((d) => bindProp(d, n.id, f.field, v === '' ? null : v))}
          />
        </div>
      ))}
    </div>
  );
}

function SingleHeader({ ctx, n, nodes }: { ctx: EditorCtx; n: BNode; nodes: BNode[] }) {
  const st = ctx.store;
  const doc = st.doc;
  const instance = n.type === 'INSTANCE' ? n : null;
  const main = instance?.componentId ? doc.nodes[instance.componentId] : null;
  const set = main && doc.nodes[main.parent]?.type === 'COMPONENT_SET' ? doc.nodes[main.parent] : null;
  const variants = set ? set.children.map((c) => doc.nodes[c]).filter(Boolean) : [];
  const current = main ? variantProps(main.name) : {};
  const propNames = [...new Set(variants.flatMap((v) => Object.keys(variantProps(v.name))))];
  const insideInst = !!n.mainRef;
  const ownSet = n.type === 'COMPONENT' && doc.nodes[n.parent]?.type === 'COMPONENT_SET' ? doc.nodes[n.parent] : null;
  const compish = n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'COMPONENT_SET';
  const [swap, setSwap] = useState<{ x: number; y: number } | null>(null);
  const [varPick, setVarPick] = useState<{ prop: string; x: number; y: number } | null>(null);
  const [editDesc, setEditDesc] = useState(false);
  const title = instance ? (main ? (set ? set.name : main.name) : 'Missing component') : ownSet ? ownSet.name : compish ? n.name : TYPE_LABEL[n.type];
  const describable = n.type === 'COMPONENT' || n.type === 'COMPONENT_SET';
  // Figma resets an instance only when something on it differs from the main
  const overridden = !!instance && (!!instance.overrides?.length || !!Object.keys(instance.propValues ?? {}).length || descendants(doc, instance.id).some((c) => !!doc.nodes[c]?.overrides?.length));
  const more: { label: string; keys?: string; disabled?: boolean; run: () => void }[] = instance
    ? [
        { label: 'Create component', keys: keyLabel('mod+alt+KeyK'), run: () => runAction(ctx, 'cmp.create') },
        { label: 'Detach instance', keys: keyLabel('mod+alt+KeyB'), run: () => runAction(ctx, 'cmp.detach') },
        { label: 'Reset instance', disabled: !overridden, run: () => runAction(ctx, 'cmp.reset') },
        { label: 'Reset name', run: () => runAction(ctx, 'cmp.resetName') },
        { label: 'Go to main component', run: () => runAction(ctx, 'cmp.main') },
        { label: 'Use as mask', disabled: true, run: () => {} },
      ]
    : [
        { label: 'Create instance', run: () => runAction(ctx, 'cmp.instance') },
        ...(n.type === 'COMPONENT' && !ownSet ? [{ label: 'Add variant', run: () => runAction(ctx, 'cmp.addVariant') }] : []),
        ...(ownSet ? [{ label: 'Select the set', run: () => st.setSelection([ownSet.id]) }] : []),
        { label: n.description ? 'Edit description' : 'Add description', run: () => setEditDesc(true) },
      ];
  const setValue = (k: string, v: string) =>
    st.edit((d) => {
      const props = variantProps(n.name);
      props[k] = v.trim() || props[k];
      d.mut(n.id).name = variantName(props);
    });
  return (
    <div className="border-b px-4 py-3" style={{ borderColor: C.line }}>
      <div className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: compish ? C.purple : '#fff' }}>
        {n.type === 'COMPONENT' && (ownSet ? <Diamond size={13} fill="currentColor" /> : <Component size={13} />)}
        {n.type === 'INSTANCE' && <Diamond size={13} />}
        {n.type === 'COMPONENT_SET' && <LayoutGrid size={13} />}
        {n.type === 'FRAME' || n.type === 'GROUP' ? (
          <TypeMenu ctx={ctx} n={n} />
        ) : instance && main ? (
          <button className="flex min-w-0 items-center gap-1 rounded px-1 py-0.5 hover:bg-[#3a3a3a]" title="Swap instance" aria-haspopup="dialog" aria-expanded={!!swap} onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const aside = e.currentTarget.closest('aside')?.getBoundingClientRect();
              setSwap({ x: (aside?.right ?? window.innerWidth) - 40, y: r.bottom + 54 });
            }}>
            <span className="truncate">{title}</span>
            <ChevronDown size={12} />
          </button>
        ) : (
          <span className="truncate">{title}</span>
        )}
        <div className="ml-auto flex items-center">
          <IconBtn title="Copy CSS" onClick={() => runAction(ctx, 'edit.copyCss')}>
            <Code2 size={14} />
          </IconBtn>
          {!compish && n.type !== 'SECTION' && !insideInst && <ComponentMenu ctx={ctx} nodes={nodes} />}
          {/* Figma: Add variant beside a standalone main component's name (it becomes a set) */}
          {n.type === 'COMPONENT' && !ownSet && !insideInst && (
            <IconBtn title="Add variant" onClick={() => runAction(ctx, 'cmp.addVariant')}>
              <span className="relative grid place-items-center">
                <Diamond size={13} />
                <span className="absolute -bottom-1 -right-1.5 text-[10px] font-bold leading-none">+</span>
              </span>
            </IconBtn>
          )}
          {compish && <MoreMenu items={more} />}
        </div>
      </div>
      {instance && main && (
        // Figma: the main component's source under the name; clicking it goes to the main
        <button className="mt-0.5 flex h-6 items-center gap-1.5 rounded px-1 text-[11px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="Go to main component" onClick={() => runAction(ctx, 'cmp.main')}>
          From this file <Diamond size={11} />
        </button>
      )}
      {compish && (editDesc || n.description) && (
        <div className="mt-2">
          {editDesc ? (
            <TextField
              value={n.description ?? ''}
              placeholder="Add a description"
              onCommit={(v) => {
                st.edit((d) => setProps(d, n.id, { description: v || undefined }));
                setEditDesc(false);
              }}
            />
          ) : (
            <div className="cursor-text text-[11px] leading-relaxed text-[#b3b3b3]" onClick={() => describable && setEditDesc(true)}>
              {n.description}
            </div>
          )}
        </div>
      )}
      {n.type === 'COMPONENT' && !ownSet && <PropsSection ctx={ctx} ownerId={n.id} />}
      {ownSet && (
        <div className="mt-2 flex flex-col gap-1.5">
          <div className="text-[11px] text-[#8c8c8c]">Current variant</div>
          {Object.entries(variantProps(n.name)).map(([k, v], i) => (
            <div key={k} className="proto-row grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
              <span className="truncate">{k}</span>
              <VariantValueField first={i === 0} value={v} onCommit={(nv) => setValue(k, nv)} />
            </div>
          ))}
        </div>
      )}
      {n.type === 'COMPONENT_SET' && (
        <>
          <PropsSection ctx={ctx} ownerId={n.id} />
          <div className="mt-1">
            <SmallBtn onClick={() => runAction(ctx, 'cmp.addVariant')}>+ Add variant</SmallBtn>
          </div>
        </>
      )}
      {!compish && !insideInst && mainOf(doc, n.id) && <PropBindings ctx={ctx} n={n} mainId={mainOf(doc, n.id)!} />}
      {instance && (
        // Figma: the variant properties first (State…), then the bound Boolean / Text / Instance swap / Slot rows
        <div className="mt-2 flex flex-col gap-1.5">
          {propNames.map((p) => {
            const values = [...new Set(variants.map((v) => variantProps(v.name)[p]).filter(Boolean))];
            const bound = instance.varProps?.[p];
            const variable = bound ? doc.variables?.vars.find((v) => v.id === bound) : undefined;
            const pick = (v: string) => {
              const want = { ...current, [p]: v };
              const match = variants.find((x) => Object.entries(want).every(([k, val]) => variantProps(x.name)[k] === val)) ?? variants.find((x) => variantProps(x.name)[p] === v);
              if (!match) return;
              st.edit((d) => {
                const m = d.mut(instance.id);
                m.componentId = match.id;
                // choosing by hand detaches the variable on this property, like Figma
                if (m.varProps?.[p]) {
                  const vp = { ...m.varProps };
                  delete vp[p];
                  m.varProps = Object.keys(vp).length ? vp : undefined;
                }
              });
            };
            const unbind = () =>
              st.edit((d) => {
                const m = d.mut(instance.id);
                const vp = { ...(m.varProps ?? {}) };
                delete vp[p];
                m.varProps = Object.keys(vp).length ? vp : undefined;
              });
            const truthy = (v: string) => /^(on|true|yes|enabled|active|checked)$/i.test(v);
            const falsy = (v: string) => /^(off|false|no|disabled|inactive|unchecked)$/i.test(v);
            const boolLike = values.length === 2 && values.some(truthy) && values.some(falsy);
            let control: ReactNode;
            if (variable) {
              control = (
                <div className="flex h-7 items-center gap-1 rounded-[5px] bg-[#2F3B4E] px-1.5 text-[11px] text-[#9cc9f5]" title={`Follows ${variable.name}`}>
                  <Hexagon size={11} className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{variable.name}</span>
                  <button className="grid size-4 shrink-0 place-items-center rounded text-[#b3b3b3] hover:text-white" title="Detach variable" onClick={unbind}>
                    <Unlink size={10} />
                  </button>
                </div>
              );
            } else if (boolLike) {
              const onValue = values.find(truthy)!;
              const offValue = values.find(falsy)!;
              const on = (current[p] ?? values[0]) === onValue;
              control = (
                <div className="flex h-7 items-center">
                  <button role="switch" aria-checked={on} title={`${offValue} / ${onValue}`} className="relative h-4 w-7 rounded-full transition-colors" style={{ background: on ? '#0D99FF' : '#5a5a5a' }} onClick={() => pick(on ? offValue : onValue)}>
                    <span className="absolute top-0.5 size-3 rounded-full bg-white transition-all" style={{ left: on ? 14 : 2 }} />
                  </button>
                </div>
              );
            } else {
              control = <ListBox label={p} value={current[p] ?? values[0]} options={values} onChange={pick} />;
            }
            return (
              <div key={p} className="group grid grid-cols-[84px_1fr_24px] items-center gap-1.5 text-[11px]" data-instance-prop={p}>
                <span className="truncate text-[#b3b3b3]">{p}</span>
                {control}
                <span className={variable ? '' : 'opacity-0 focus-within:opacity-100 group-hover:opacity-100'}>
                  <IconBtn title="Apply variable" className="!min-w-6 !px-0" active={!!variable} onClick={() => setVarPick({ prop: p, ...anchorOf() })}>
                    <Hexagon size={11} />
                  </IconBtn>
                </span>
              </div>
            );
          })}
          {main && <InstanceProps ctx={ctx} instance={instance} mainId={main.id} />}
        </div>
      )}
      {insideInst && (
        <div className="mt-2 flex gap-1">
          <SmallBtn onClick={() => runAction(ctx, 'cmp.main')}>Go to main</SmallBtn>
          {!!n.overrides?.length && <SmallBtn onClick={() => runAction(ctx, 'cmp.reset')}>Reset changes</SmallBtn>}
        </div>
      )}
      {swap && instance && <SwapInstance ctx={ctx} n={instance} anchor={swap} close={() => setSwap(null)} />}
      {varPick && instance && (
        <VariablePicker
          ctx={ctx}
          anchor={{ x: varPick.x, y: varPick.y }}
          close={() => setVarPick(null)}
          title={`Apply variable · ${varPick.prop}`}
          fit={(v) => v.type === 'STRING' || v.type === 'BOOLEAN'}
          current={instance.varProps?.[varPick.prop]}
          nodeId={instance.id}
          onPick={(v) => {
            st.edit((d) => {
              const m = d.mut(instance.id);
              m.varProps = { ...(m.varProps ?? {}), [varPick.prop]: v.id };
            });
            setVarPick(null);
          }}
        />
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

/** The contrast checker's reference: the solid colour behind the layer (the nearest parent with an opaque
 *  solid fill on top, else the page), and for text its size and weight. */
function contrastOf(doc: BoardDoc, n: BNode, pageId: string): ContrastInfo {
  let bg: string | undefined;
  for (let id = n.parent; id && doc.nodes[id]; id = doc.nodes[id].parent) {
    const top = doc.nodes[id].fills.filter((f) => f.visible).slice(-1)[0];
    if (top?.type === 'SOLID' && top.opacity >= 0.99) {
      bg = top.color;
      break;
    }
  }
  bg ??= doc.pages.find((p) => p.id === pageId)?.bg ?? '#FFFFFF';
  return { background: /^#[0-9a-f]{6}$/i.test(bg) ? bg.toUpperCase() : '#FFFFFF', text: n.type === 'TEXT' ? { size: n.fontSize ?? 16, weight: Number(n.fontWeight ?? 400) } : undefined };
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
  /** which paint's colour popover is open, and where */
  const [pop, setPop] = useState<{ i: number; x: number; y: number; tab?: 'libraries' } | null>(null);
  const swatches = useMemo(() => (pop ? pageSwatches(ctx.store.doc, ctx.store.pageId) : []), [pop, ctx.store.doc, ctx.store.pageId]);
  const openPop = (i: number, el: HTMLElement, tab?: 'libraries') => {
    const r = el.getBoundingClientRect();
    const panel = el.closest('aside')?.getBoundingClientRect();
    setPop({ i, x: panel ? panel.left : r.left, y: r.top, tab });
  };
  const library: LibraryColor[] = [
    ...styles.map((s) => ({ id: s.id, name: s.name, color: s.color, kind: 'style' as const })),
    ...(store?.vars ?? []).filter((v) => v.type === 'COLOR').map((v) => ({ id: v.id, name: v.name, color: String(Object.values(v.values)[0] ?? '#000000'), kind: 'variable' as const })),
  ];
  const addPaint = () => {
    ap.set((x) => ({
      [kind]: [...(same ? paints : x[kind]), solid(kind === 'fills' ? (x[kind].length ? '#000000' : x.type === 'TEXT' ? '#000000' : '#D9D9D9') : '#000000', kind === 'fills' && x[kind].length ? 0.2 : 1)],
    }));
    // open the new paint's editor, anchored to its row (the new paint is listed first)
    requestAnimationFrame(() => {
      const sw = document.querySelector<HTMLElement>(`aside [data-paint-kind="${kind}"]`);
      const r = sw?.getBoundingClientRect();
      const panel = sw?.closest('aside')?.getBoundingClientRect();
      if (r) setPop({ i: Number(sw!.dataset.paintSwatch), x: panel ? panel.left : r.left, y: r.top });
    });
  };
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
              <div data-paint-row className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5" style={{ opacity: p.visible ? 1 : 0.45 }}>
                <button
                  type="button"
                  data-paint-swatch={i}
                  data-paint-kind={kind}
                  aria-label={`${kind === 'fills' ? 'Fill' : 'Stroke'} colour`}
                  className="relative size-4 shrink-0 overflow-hidden rounded-[3px] border border-white/10"
                  style={{ background: 'repeating-conic-gradient(#666 0% 25%, #999 0% 50%) 50% / 6px 6px' }}
                  onClick={(e) => {
                    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    const panel = (e.currentTarget as HTMLElement).closest('aside')?.getBoundingClientRect();
                    setPop(pop?.i === i ? null : { i, x: panel ? panel.left : r.left, y: r.top });
                  }}
                >
                  <span className="absolute inset-0" style={{ background: p.type === 'IMAGE' && p.src ? `center / cover url("${p.src}")` : p.type === 'LINEAR' ? gradientCss({ ...p, angle: p.gradient === 'LINEAR' || !p.gradient ? 135 : p.angle }) : p.color, opacity: p.type === 'SOLID' ? p.opacity : 1 }} />
                </button>
                {p.var && store?.vars.find((t) => t.id === p.var) ? (
                  <button className="min-w-0 flex-1 truncate text-left text-[11px] text-white" title={store.vars.find((t) => t.id === p.var)!.description || 'Change variable'} onClick={() => setPicker({ ...anchorOf(), index: i })}>
                    {store.vars.find((t) => t.id === p.var)!.name}
                  </button>
                ) : p.type === 'PATTERN' ? (
                  <button type="button" className="min-w-0 flex-1 truncate text-left text-[11px] text-white" onClick={(e) => openPop(i, e.currentTarget)}>
                    Pattern
                  </button>
                ) : p.type === 'IMAGE' ? (
                  <button
                    className="flex-1 text-left text-[11px] text-white"
                    onClick={(e) => {
                      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      const panel = (e.currentTarget as HTMLElement).closest('aside')?.getBoundingClientRect();
                      setPop({ i, x: panel ? panel.left : r.left, y: r.top });
                    }}
                  >
                    Image
                  </button>
                ) : p.type === 'LINEAR' ? (
                  <button type="button" className="min-w-0 flex-1 truncate text-left text-[11px] text-white" onClick={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); const panel = (e.currentTarget as HTMLElement).closest('aside')?.getBoundingClientRect(); setPop({ i, x: panel ? panel.left : r.left, y: r.top }); }}>
                    {({ LINEAR: 'Linear', RADIAL: 'Radial', ANGULAR: 'Angular', DIAMOND: 'Diamond' } as const)[p.gradient ?? 'LINEAR']}
                  </button>
                ) : (
                  <HexCombo
                    color={p.color}
                    onChange={(c) => update(i, { color: c })}
                    library={library}
                    onLibrary={(c) => (c.kind === 'variable' ? paintVarPicker(ctx, nodes.map((x) => x.id), kind, i, store!.vars.find((v) => v.id === c.id)!) : update(i, { type: 'SOLID', color: c.color, var: undefined }))}
                    onSeeMore={() => {
                      const sw = document.querySelector<HTMLElement>(`aside [data-paint-kind="${kind}"][data-paint-swatch="${i}"]`);
                      if (sw) openPop(i, sw, 'libraries');
                    }}
                  />
                )}
                {p.var && (
                  <button className="grid size-5 shrink-0 place-items-center rounded text-[#b3b3b3] hover:text-white" title="Detach variable" onClick={() => update(i, { var: undefined })}>
                    <Unlink size={12} />
                  </button>
                )}
                {(p.type === 'SOLID' || p.stops?.length || p.type === 'IMAGE' || p.type === 'PATTERN') && (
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
              <IconBtn title={p.visible ? 'Hide' : 'Show'} onClick={() => update(i, { visible: !p.visible })}>
                {p.visible ? <Eye size={13} /> : <EyeOff size={13} />}
              </IconBtn>
              <RemoveBtn title="Remove" onClick={() => ap.set({ [kind]: paints.filter((_, j) => j !== i) } as Partial<BNode>)} />
            </div>
          );
        })
      )}
      {same && pop && paints[pop.i] && (
        <PaintPopover
          key={`${pop.i}-${pop.tab ?? 'custom'}`}
          paint={paints[pop.i]}
          anchor={pop}
          title={kind === 'strokes' ? 'Stroke' : undefined}
          swatches={swatches}
          library={library}
          initialTab={pop.tab}
          target={nodes.length === 1 ? { node: n.id, kind, index: pop.i } : undefined}
          board={
            kind === 'fills' && nodes.length === 1
              ? {
                  doc: ctx.store.doc,
                  node: n.id,
                  goTo: (id) => {
                    // Figma: the selection moves to the source and the destination's picker closes
                    setPop(null);
                    ctx.store.setSelection([id]);
                    setTimeout(() => fitBox(ctx, absBox(ctx.store.docRef.current, id), 1), 0);
                  },
                }
              : undefined
          }
          contrast={nodes.length === 1 ? contrastOf(ctx.store.doc, n, ctx.store.pageId) : undefined}
          close={() => setPop(null)}
          onEnd={ap.commit}
          onChange={(patch, live) => update(pop.i, patch, live)}
          onLibrary={(c) => (c.kind === 'variable' ? paintVarPicker(ctx, nodes.map((x) => x.id), kind, pop.i, store!.vars.find((v) => v.id === c.id)!) : update(pop.i, { type: 'SOLID', color: c.color, var: undefined }))}
          onPickImage={
            kind === 'fills'
              ? () => {
                  editIdx.current = pop.i;
                  imgInput.current?.click();
                }
              : undefined
          }
        />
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
          const { src, w, h } = await fileToDataUrl(f);
          // a replacement keeps the paint's fit, rotation and adjustments (Figma's upload replacement); a crop starts again
          const was = paints[editIdx.current];
          update(editIdx.current, { type: 'IMAGE', src, imageSize: { w, h }, fit: was?.type === 'IMAGE' && was.fit ? was.fit : 'FILL', crop: undefined, opacity: was?.type === 'IMAGE' ? was.opacity : 1 });
        }}
      />
    </Section>
  );
}

const FX_KINDS: { value: Effect['type']; label: string }[] = [
  { value: 'DROP_SHADOW', label: 'Drop shadow' },
  { value: 'INNER_SHADOW', label: 'Inner shadow' },
  { value: 'SMOOTH_SHADOW', label: 'Beautiful shadow' },
  { value: 'LAYER_BLUR', label: 'Layer blur' },
  { value: 'BACKGROUND_BLUR', label: 'Background blur' },
  { value: 'NOISE', label: 'Noise' },
  { value: 'GLASS', label: 'Glass' },
];
/** Sensible starting values when an effect changes kind, as Figma and the Beautiful Shadows plugin give. */
function retype(e: Effect, v: Effect['type']): Partial<Effect> {
  return {
    type: v,
    ...(v === 'SMOOTH_SHADOW' ? { angle: e.angle ?? 180, distance: e.distance ?? 18, intensity: e.intensity ?? 0.1, softness: e.softness ?? 0.15 } : {}),
    // each kind starts from its own valid values; a field one kind uses (size) never leaks into another
    ...(v === 'NOISE' ? { size: e.type === 'NOISE' ? (e.size ?? 2) : 2, amount: e.type === 'NOISE' ? (e.amount ?? 0.5) : 0.5, opacity: e.type === 'NOISE' ? e.opacity : 0.25 } : {}),
    ...(v === 'GLASS' ? { blur: e.type === 'GLASS' ? e.blur : 12, size: e.type === 'GLASS' ? (e.size ?? 0.5) : 0.5, opacity: e.type === 'GLASS' ? e.opacity : 0.2 } : {}),
    ...(v === 'LAYER_BLUR' || v === 'BACKGROUND_BLUR' ? { blur: e.blur || 4 } : {}),
  };
}
function FxGlyph({ type }: { type: Effect['type'] }) {
  if (type === 'NOISE') return <span className="size-3 rounded-[3px] border border-white/60" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.7) 0.6px, transparent 0.8px)', backgroundSize: '3px 3px' }} />;
  if (type === 'GLASS') return <span className="size-3 rounded-[3px] border border-white/70 bg-white/20" />;
  if (type.includes('BLUR')) return <span className="size-3 rounded-[3px] border border-white/60" style={{ filter: 'blur(1px)' }} />;
  return <span className="size-3 rounded-[3px] border border-white/60" style={{ boxShadow: type === 'INNER_SHADOW' ? 'inset 1px 1px 0 rgba(255,255,255,.5)' : type === 'SMOOTH_SHADOW' ? '0 2px 3px rgba(255,255,255,.45)' : '1px 1px 0 rgba(255,255,255,.5)' }} />;
}

/** Figma's effect settings card, beside the panel: one kind's controls, with the kind in its header. */
function FxPopover({ ctx, node, e, anchor, close, upd, commit, onPickVar }: { ctx: EditorCtx; node: BNode; e: Effect; anchor: { x: number; y: number }; close: () => void; upd: (id: string, patch: Partial<Effect>, live?: boolean) => void; commit: () => void; onPickVar: (id: string, x: number, y: number) => void }) {
  const W = 268;
  // the card is movable by its header (Figma's is), and non-modal: the canvas stays usable, its handles included
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ sx: number; sy: number; x: number; y: number } | null>(null);
  const headerDrag = (ev: React.PointerEvent) => {
    ev.stopPropagation();
    dragRef.current = { sx: ev.clientX, sy: ev.clientY, x: left, y: top };
    const move = (m: PointerEvent) => dragRef.current && setPos({ x: dragRef.current.x + m.clientX - dragRef.current.sx, y: dragRef.current.y + m.clientY - dragRef.current.sy });
    const up = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  // Esc closes the card (keeping a live pick), before the canvas treats it as "cancel"
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      // a colour popover opened from this card is on top: it closes first, this card stays
      if (document.querySelector('[data-paint-popover]')) return;
      // Escape is being recorded as a key trigger
      if (document.querySelector('[data-key-capture]')) return;
      ev.stopImmediatePropagation();
      commit();
      close();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [commit, close]);
  const left = pos ? pos.x : Math.max(8, anchor.x - W - 14);
  const top = pos ? pos.y : Math.max(8, Math.min(anchor.y - 12, window.innerHeight - 420));
  const row = (label: string, control: ReactNode) => (
    <div className="grid grid-cols-[64px_1fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
      <span className="text-[#b3b3b3]">{label}</span>
      {control}
    </div>
  );
  const live = (patch: Partial<Effect>) => upd(e.id, patch, true);
  const set = (patch: Partial<Effect>) => upd(e.id, patch);
  const isBlur = e.type === 'LAYER_BLUR' || e.type === 'BACKGROUND_BLUR';
  const progressive = e.blurType === 'PROGRESSIVE';
  const dirOf = (): 'down' | 'up' | 'right' | 'left' => {
    const s = e.startOffset ?? { x: 0.5, y: 0 };
    const t = e.endOffset ?? { x: 0.5, y: 1 };
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';
  };
  const setDir = (d: 'down' | 'up' | 'right' | 'left') => {
    const map = { down: [{ x: 0.5, y: 0 }, { x: 0.5, y: 1 }], up: [{ x: 0.5, y: 1 }, { x: 0.5, y: 0 }], right: [{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }], left: [{ x: 1, y: 0.5 }, { x: 0, y: 0.5 }] } as const;
    set({ startOffset: map[d][0], endOffset: map[d][1] });
  };
  const colourRow = (
    <div className="flex h-7 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
      <Swatch color={e.color} opacity={e.opacity} onPick={(c) => live({ color: c, colorVar: undefined })} onCommit={commit} />
      {e.colorVar && ctx.store.doc.variables?.vars.find((x) => x.id === e.colorVar) ? (
        <button className="min-w-0 flex-1 truncate text-left text-[11px]" title="Colour variable — click to detach" onClick={() => set({ colorVar: undefined })}>
          {ctx.store.doc.variables.vars.find((x) => x.id === e.colorVar)!.name}
        </button>
      ) : (
        <HexField color={e.color} onChange={(c) => set({ color: c, colorVar: undefined })} />
      )}
      {ctx.store.doc.variables?.vars.some((x) => fits(x, 'effect')) && (
        <button className="grid size-5 shrink-0 place-items-center rounded text-[#9a9a9a] hover:text-white" title="Apply colour variable" onClick={(ev) => onPickVar(e.id, Math.min(ev.clientX, window.innerWidth - 270), ev.clientY)}>
          <Hexagon size={11} />
        </button>
      )}
      <NumField value={Math.round(e.opacity * 100)} suffix="%" decimals={0} min={0} max={100} width={54} onChange={(v) => live({ opacity: v / 100 })} onCommit={commit} />
    </div>
  );
  return (
    <>
      <div data-fx-popover className="fixed z-[71] flex flex-col gap-2 rounded-[10px] bg-[#2c2c2c] p-3 text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={{ left, top, width: W }} onPointerDown={(ev) => ev.stopPropagation()}>
        <div data-fx-handle-bar className="-mx-1 -mt-1 flex h-8 cursor-grab items-center gap-1 active:cursor-grabbing" onPointerDown={headerDrag}>
          <FxGlyph type={e.type} />
          <div className="min-w-0 flex-1" onPointerDown={(ev) => ev.stopPropagation()}>
            <Select value={e.type} options={FX_KINDS} onChange={(v) => set(retype(e, v))} width="100%" />
          </div>
          <button className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" aria-label="Close" onClick={() => (commit(), close())}>
            ×
          </button>
        </div>
        {(e.type === 'DROP_SHADOW' || e.type === 'INNER_SHADOW') && (
          <>
            {row('Position', <div className="grid grid-cols-2 gap-1.5"><NumField label="X" value={e.x} onChange={(v) => live({ x: v })} onCommit={commit} /><NumField label="Y" value={e.y} onChange={(v) => live({ y: v })} onCommit={commit} /></div>)}
            {row('Blur', <NumField value={e.blur} min={0} onChange={(v) => live({ blur: v })} onCommit={commit} />)}
            {row('Spread', <NumField value={e.spread} onChange={(v) => live({ spread: v })} onCommit={commit} />)}
            {row('Color', colourRow)}
          </>
        )}
        {e.type === 'SMOOTH_SHADOW' && (
          <>
            <LightPicker e={e} onLive={live} onCommit={commit} />
            {row('Angle', <NumField value={e.angle ?? 180} suffix="°" decimals={0} min={0} max={360} onChange={(v) => live({ angle: v })} onCommit={commit} />)}
            {row('Distance', <NumField value={e.distance ?? 18} decimals={0} min={0} onChange={(v) => live({ distance: v })} onCommit={commit} />)}
            {row('Intensity', <NumField value={Math.round((e.intensity ?? 0.1) * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ intensity: v / 100 })} onCommit={commit} />)}
            {row('Softness', <NumField value={Math.round((e.softness ?? 0.15) * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ softness: v / 100 })} onCommit={commit} />)}
            {row('Color', colourRow)}
          </>
        )}
        {isBlur && (
          <>
            <Seg>
              <SegBtn active={!progressive} onClick={() => set({ blurType: 'NORMAL' })}>
                <span className="px-2 text-[11px]">Uniform</span>
              </SegBtn>
              <SegBtn active={progressive} onClick={() => set({ blurType: 'PROGRESSIVE', startBlur: e.startBlur ?? 0, startOffset: e.startOffset ?? { x: 0.5, y: 0 }, endOffset: e.endOffset ?? { x: 0.5, y: 1 } })}>
                <span className="px-2 text-[11px]">Progressive</span>
              </SegBtn>
            </Seg>
            {!progressive && row('Blur', <NumField value={e.blur} min={0} onChange={(v) => live({ blur: v })} onCommit={commit} />)}
            {progressive && (
              <>
                {row('Start', <NumField value={e.startBlur ?? 0} min={0} onChange={(v) => live({ startBlur: v })} onCommit={commit} />)}
                {row('End', <NumField value={e.blur} min={0} onChange={(v) => live({ blur: v })} onCommit={commit} />)}
                {row(
                  'Direction',
                  <Seg>
                    {(['down', 'up', 'right', 'left'] as const).map((d) => (
                      <SegBtn key={d} active={dirOf() === d} title={`Blur grows ${d}`} onClick={() => setDir(d)}>
                        <span className="px-1 text-[12px]">{d === 'down' ? '↓' : d === 'up' ? '↑' : d === 'right' ? '→' : '←'}</span>
                      </SegBtn>
                    ))}
                  </Seg>,
                )}
              </>
            )}
          </>
        )}
        {e.type === 'NOISE' && (
          <>
            {row('Size', <NumField value={e.size ?? 2} decimals={1} min={0.5} max={16} onChange={(v) => live({ size: v })} onCommit={commit} />)}
            {row('Amount', <NumField value={Math.round((e.amount ?? 0.5) * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ amount: v / 100 })} onCommit={commit} />)}
            {row('Color', colourRow)}
          </>
        )}
        {e.type === 'GLASS' && (
          <>
            {row('Blur', <NumField value={e.blur} min={0} onChange={(v) => live({ blur: v })} onCommit={commit} />)}
            {row('Refraction', <NumField value={Math.round((e.size ?? 0.5) * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ size: v / 100 })} onCommit={commit} />)}
            {row('Strength', <NumField value={Math.round(e.opacity * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ opacity: v / 100 })} onCommit={commit} />)}
          </>
        )}
        {node.type === 'TEXT' && isBlur && <div className="text-[10.5px] text-[#8c8c8c]">Blur applies to the text's layer.</div>}
      </div>
    </>
  );
}

/** The Beautiful Shadows light: drag the light around the card and the shadow falls away from it. */
function LightPicker({ e, onLive, onCommit }: { e: Effect; onLive: (p: Partial<Effect>) => void; onCommit: () => void }) {
  const W = 244;
  const H = 150;
  const cx = W / 2;
  const cy = H / 2;
  const angle = ((e.angle ?? 180) * Math.PI) / 180;
  const dist = Math.min(70, (e.distance ?? 18) * 2);
  // the light sits opposite the shadow: at angle 180° (shadow below) it is above the card
  const lx = cx + Math.sin(angle) * dist;
  const ly = cy + Math.cos(angle) * dist;
  const layers = smoothShadowLayers(e);
  const shadow = layers.map((l) => `${l.x}px ${l.y}px ${l.blur}px 0 ${hexWithAlpha(e.color, l.alpha)}`).join(', ');
  const drag = (ev: React.PointerEvent) => {
    const box = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const move = (m: PointerEvent) => {
      const x = m.clientX - box.left - cx;
      const y = m.clientY - box.top - cy;
      const d = Math.hypot(x, y);
      const a = (Math.atan2(x, y) * 180) / Math.PI; // 0 = light below (shadow up), 180 = light above
      onLive({ angle: Math.round(((a % 360) + 360) % 360), distance: Math.round(Math.min(70, d) / 2) });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      onCommit();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    move(ev.nativeEvent);
  };
  return (
    <div data-light-picker className="relative cursor-crosshair select-none overflow-hidden rounded-[8px]" style={{ width: W, height: H, background: 'radial-gradient(circle at ' + lx + 'px ' + ly + 'px, #f4f4f4, #dedede 70%)' }} onPointerDown={drag} title="Drag the light to place the shadow">
      <div className="absolute rounded-[10px] bg-white" style={{ left: cx - 30, top: cy - 30, width: 60, height: 60, boxShadow: shadow }} />
      <div className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0d99ff] bg-white shadow" style={{ left: lx, top: ly }} />
    </div>
  );
}
const hexWithAlpha = (hex: string, a: number) => {
  const h = hex.replace('#', '').padEnd(6, '0');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
};

function Effects({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const ap = useApply(ctx, nodes.map((n) => n.id));
  const n = nodes[0];
  const [open, setOpen] = useState<string | null>(null);
  const [fxPicker, setFxPicker] = useState<{ x: number; y: number } | null>(null);
  const [shadowPick, setShadowPick] = useState<{ id: string; x: number; y: number } | null>(null);
  const [fxAnchor, setFxAnchor] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    setOpen(null);
    fxUI.set(null);
  }, [n.id]);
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
        <div key={e.id} data-effect-row={e.type} className="flex items-center gap-1">
          <button
            data-effect-open
            className="grid size-7 shrink-0 place-items-center rounded-[5px] hover:bg-[#3a3a3a]"
            title="Effect settings"
            style={{ background: open === e.id ? '#3a3a3a' : undefined }}
            onClick={(ev) => {
              const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
              const next = open === e.id ? null : e.id;
              setOpen(next);
              fxUI.set(next ? { node: n.id, effect: next } : null);
              setFxAnchor({ x: r.left, y: r.top });
            }}
          >
            <FxGlyph type={e.type} />
          </button>
          <Select value={e.type} options={FX_KINDS} onChange={(v) => upd(e.id, retype(e, v))} width="100%" />
          <IconBtn title={e.visible ? 'Hide' : 'Show'} onClick={() => upd(e.id, { visible: !e.visible })}>
            {e.visible ? <Eye size={13} /> : <EyeOff size={13} />}
          </IconBtn>
          <RemoveBtn title="Remove" onClick={() => ap.set((x) => ({ effects: x.effects.filter((f) => f.id !== e.id) }))} />
        </div>
      ))}
      {open && n.effects.find((e) => e.id === open) && fxAnchor && (
        <FxPopover ctx={ctx} node={n} e={n.effects.find((e) => e.id === open)!} anchor={fxAnchor} close={() => (setOpen(null), fxUI.set(null))} upd={upd} commit={ap.commit} onPickVar={(id, x, y) => setShadowPick({ id, x, y })} />
      )}
    </Section>
  );
}

const EXPORT_SCALES = [0.5, 0.75, 1, 1.5, 2, 3, 4];
/** Figma's order for a new row: the next preset scale not already in use */
const NEXT_SCALES = [1, 2, 3, 4, 0.5, 0.75, 1.5];

function ExportSection({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  // export settings live on the layers (undo, save and reload keep them); with several layers selected the
  // rows show when they agree, and an edit applies to all of them
  type Row = NonNullable<BNode['exports']>[number];
  const first = JSON.stringify(nodes[0]?.exports ?? []);
  const same = nodes.every((n) => JSON.stringify(n.exports ?? []) === first);
  const rows: Row[] = same ? (nodes[0]?.exports ?? []) : [];
  const setRows = (f: (r: Row[]) => Row[]) =>
    ctx.store.edit((d) => {
      for (const n of nodes) {
        const next = f(same ? rows : []);
        d.mut(n.id).exports = next.length ? next : undefined;
      }
    });
  const addRow = () => setRows((r) => [...r, { scale: NEXT_SCALES.find((v) => !r.some((x) => x.scale === v)) ?? 1, format: 'PNG' }]);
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
          <Select value={r.scale} options={EXPORT_SCALES.map((v) => ({ value: v, label: `${v}x` }))} onChange={(v) => setRows((rs) => rs.map((x, j) => (j === i ? { ...x, scale: v } : x)))} width="40%" />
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

const PROTO_ROW = 'proto-row grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]';

const DIR_ICON: Record<string, typeof ArrowRight> = { LEFT: ArrowLeft, RIGHT: ArrowRight, BOTTOM: ArrowDown, TOP: ArrowUp };

/** Transition controls as Figma's card lays them out: Animation, Animate matching layers, Direction, Easing, Duration, then the curve. */
function TransitionEditor({ t, onChange }: { t: Transition; onChange: (t: Transition) => void }) {
  const def = TRANSITIONS.find((x) => x.type === t.type);
  return (
    <div className="flex flex-col gap-1.5" data-transition-editor>
      <div className={PROTO_ROW}>
        <span>Animation</span>
        <PMenu
          name="animation"
          value={t.type}
          groups={[{ items: TRANSITIONS.slice(0, 3).map((x) => ({ value: x.type, label: x.label })) }, { items: TRANSITIONS.slice(3).map((x) => ({ value: x.type, label: x.label })) }]}
          onPick={(v) => onChange(v === 'INSTANT' ? { ...t, type: 'INSTANT' } : { ...animated(v), duration: t.duration, easing: t.easing, bezier: t.bezier, spring: t.spring, direction: t.direction ?? 'LEFT', matchLayers: t.matchLayers })}
        />
      </div>
      {def?.directional && (
        <label className="flex h-6 items-center gap-2 text-[11px] text-[#e6e6e6]">
          <input type="checkbox" className="size-3.5 accent-[#0D99FF]" checked={!!t.matchLayers} onChange={(e) => onChange({ ...t, matchLayers: e.target.checked })} /> Animate matching layers
        </label>
      )}
      {def?.directional && (
        <div className={PROTO_ROW}>
          <span>Direction</span>
          <Seg>
            {DIRECTIONS.map((d) => {
              const I = DIR_ICON[d.id];
              return (
                <SegBtn key={d.id} active={(t.direction ?? 'LEFT') === d.id} title={d.label} onClick={() => onChange({ ...t, direction: d.id })}>
                  <I size={12} />
                </SegBtn>
              );
            })}
          </Seg>
        </div>
      )}
      {t.type !== 'INSTANT' && (
        <>
          <div className={PROTO_ROW}>
            <span>Easing</span>
            <EasingField t={t} onChange={onChange} />
          </div>
          <div className={PROTO_ROW}>
            <span>Duration</span>
            <DurationField t={t} onChange={onChange} />
          </div>
          <CurveEditor t={t} onChange={onChange} />
        </>
      )}
    </div>
  );
}

/** Figma's State disclosure on a navigation. */
function NavState({ a, onChange }: { a: Extract<PAction, { type: 'NODE' }>; onChange: (a: PAction) => void }) {
  const [open, setOpen] = useState(!!(a.resetScroll || a.resetComponents));
  return (
    <div className="proto-state flex flex-col gap-1" data-nav-state>
      <button type="button" className="flex h-6 items-center gap-1.5 text-[11px] text-[#e6e6e6]" onClick={() => setOpen((o) => !o)}>
        <ChevronDown size={11} className={`text-[#b3b3b3] transition-transform ${open ? '' : '-rotate-90'}`} /> State
      </button>
      {open && (
        <div className="flex flex-col gap-1 pl-4 text-[11px] text-[#e6e6e6]">
          <label className="flex h-6 items-center gap-2" title="When on, the destination opens scrolled to the top. When off, it keeps the scroll position it had when you left it.">
            <input type="checkbox" className="size-3.5 accent-[#0D99FF]" checked={!!a.resetScroll} onChange={(e) => onChange({ ...a, resetScroll: e.target.checked || undefined, preserveScroll: undefined })} /> Reset scroll position
          </label>
          <label className="flex h-6 items-center gap-2" title="When on, interactive components on the destination go back to their first variant.">
            <input type="checkbox" className="size-3.5 accent-[#0D99FF]" checked={!!a.resetComponents} onChange={(e) => onChange({ ...a, resetComponents: e.target.checked || undefined })} /> Reset component state
          </label>
        </div>
      )}
    </div>
  );
}

/** The variant set a layer belongs to (as a variant, or inside one / an instance of one) — where "Change to" works. */
function setOfLayer(doc: BoardDoc, id: string): BNode | null {
  for (const x0 of [id, ...ancestors(doc, id)]) {
    const x = doc.nodes[x0];
    if (!x) continue;
    if (x.type === 'COMPONENT' && doc.nodes[x.parent]?.type === 'COMPONENT_SET') return doc.nodes[x.parent];
    if (x.type === 'INSTANCE' && x.componentId && doc.nodes[doc.nodes[x.componentId]?.parent]?.type === 'COMPONENT_SET') return doc.nodes[doc.nodes[x.componentId].parent];
  }
  return null;
}
const CHANGE_TO_OFF = 'Change to only works on layers inside a component with variants';

/** One action of a reaction, with the controls Figma shows for its kind. */
function ActionEditor({ ctx, node, a, onChange, onRemove, depth = 0, fresh }: { ctx: EditorCtx; node: BNode; a: PAction; onChange: (a: PAction) => void; onRemove: () => void; depth?: number; /** just added: open its target picker (Figma) */ fresh?: boolean }) {
  const doc = ctx.store.doc;
  const screens = screensOf(doc, ctx.store.pageId);
  const own = [node.id, ...ancestors(doc, node.id)].find((x) => screens.includes(x));
  const kind = kindOf(a);
  const store = doc.variables;
  const inSet = setOfLayer(doc, node.id);
  const destOptions = (): { value: string; label: string }[] => {
    if (a.type !== 'NODE') return [];
    if (a.navigation === 'CHANGE_TO') return inSet ? inSet.children.map((c) => ({ value: c, label: Object.values(variantProps(doc.nodes[c]?.name ?? '')).join(', ') || doc.nodes[c]?.name })) : [];
    if (a.navigation === 'SCROLL_TO') {
      const out: { value: string; label: string }[] = [];
      const walk = (ids: string[], d: number) => {
        for (const c of ids) {
          const x = doc.nodes[c];
          if (!x) continue;
          out.push({ value: c, label: `${'  '.repeat(d)}${x.name}` });
          if (d < 4) walk(x.children, d + 1);
        }
      };
      if (own) walk(doc.nodes[own].children, 0);
      return out;
    }
    return screens.filter((s) => s !== own).map((s) => ({ value: s, label: doc.nodes[s].name }));
  };
  const row = (label: string, control: ReactNode) => (
    <div className={PROTO_ROW}>
      <span>{label}</span>
      {control}
    </div>
  );
  const opts = destOptions();
  const destLabel = a.type === 'NODE' ? (a.navigation === 'CHANGE_TO' ? 'Variant' : a.navigation === 'OVERLAY' || a.navigation === 'SWAP' ? 'Overlay' : 'Destination') : '';
  // the layers a media action can target: the screen and what's on it
  const mediaTargets = (): { value: string; label: string }[] => {
    if (!own) return [];
    const out = [{ value: own, label: doc.nodes[own].name }];
    const walk = (ids: string[], d: number) => {
      for (const c of ids) {
        const x = doc.nodes[c];
        if (!x) continue;
        out.push({ value: c, label: `${'  '.repeat(d)}${x.name}` });
        if (d < 4) walk(x.children, d + 1);
      }
    };
    walk(doc.nodes[own].children, 1);
    return out;
  };
  const swatches = pageSwatches(doc, ctx.store.pageId).slice(0, 12);
  const editDest = (id: string, fn: (o: BNode['overlay']) => BNode['overlay']) => ctx.store.edit((d) => setProps(d, id, { overlay: fn(d.get(id)?.overlay) }));
  return (
    <div className="proto-action flex flex-col gap-1.5 rounded-[6px] border p-2" style={{ borderColor: C.line }} data-action-kind={kind}>
      <div className="proto-row grid grid-cols-[1fr_1.3fr_auto] items-center gap-2 text-[11px] text-[#e6e6e6]">
        <span>Action</span>
        <ActionMenu value={kind} allowNone={depth === 0} groups={depth ? BRANCH_GROUPS : MENU_GROUPS} disabled={inSet ? undefined : { CHANGE_TO: CHANGE_TO_OFF }} hideDisabled={depth > 0} exclude={depth ? ['CONDITIONAL'] : undefined} onPick={(k) => (k ? onChange(actionOfKind(k, a)) : onRemove())} />
        <RemoveBtn title="Remove action" onClick={onRemove} />
      </div>
      {a.type === 'NODE' && (
        <>
          {row(
            destLabel,
            opts.length || a.destination ? (
              <PMenu name="destination" value={a.destination ?? ''} placeholder="None" autoOpen={fresh && !a.destination} groups={[{ items: [{ value: '', label: 'None' }] }, { items: opts }]} onPick={(v) => onChange({ ...a, destination: v || null })} />
            ) : (
              <span className="text-[#8c8c8c]">{a.navigation === 'CHANGE_TO' ? 'Not in a component set' : 'No other frames on this page'}</span>
            ),
          )}
          {(a.navigation === 'OVERLAY' || a.navigation === 'SWAP') && a.destination && doc.nodes[a.destination] && (
            <OverlayFields
              row={row}
              swatches={swatches}
              settings={doc.nodes[a.destination].overlay}
              onSettings={(s) => editDest(a.destination!, () => s)}
              manual={a.overlayRelativePosition}
              onManual={(p) => onChange({ ...a, overlayRelativePosition: p })}
            />
          )}
          <TransitionEditor t={a.transition ?? instant()} onChange={(t) => onChange({ ...a, transition: t })} />
          {a.navigation === 'NAVIGATE' && <NavState a={a} onChange={onChange} />}
        </>
      )}
      {(a.type === 'BACK' || a.type === 'CLOSE') && <TransitionEditor t={a.transition ?? instant()} onChange={(t) => onChange({ ...a, transition: t })} />}
      {a.type === 'URL' && row('Link', <TextField value={a.url} placeholder="https://" onCommit={(v) => onChange({ ...a, url: v })} />)}
      {a.type === 'MEDIA' && (
        <>
          {row('Animation', <PMenu name="media-target" value={a.destination ?? ''} placeholder="Choose layer" autoOpen={fresh && !a.destination} groups={[{ items: mediaTargets() }]} onPick={(v) => onChange({ ...a, destination: v })} />)}
          {a.mediaAction === 'SKIP_TO'
            ? row('Timestamp', <NumField label={<Clock size={11} />} value={a.newTimestamp ?? 0} suffix="s" decimals={2} step={0.1} min={0} max={3600} onChange={(v) => onChange({ ...a, newTimestamp: v })} />)
            : row(
                'Behavior',
                <PMenu
                  name="media-behavior"
                  value={a.mediaAction}
                  groups={[
                    {
                      items: [
                        { value: 'TOGGLE_PLAY_PAUSE', label: 'Toggle' },
                        { value: 'PLAY', label: 'Play' },
                        { value: 'PAUSE', label: 'Pause' },
                      ],
                    },
                  ]}
                  onPick={(v) => onChange({ ...a, mediaAction: v as 'PLAY' | 'PAUSE' | 'TOGGLE_PLAY_PAUSE' })}
                />,
              )}
        </>
      )}
      {a.type === 'SET_VARIABLE' &&
        (store?.vars.length ? (
          <>
            {row(
              'Target',
              <VarTargetField
                store={store}
                value={a.variable}
                autoOpen={fresh && !a.variable}
                onPick={(v) => onChange({ type: 'SET_VARIABLE', variable: v.id, value: v.type === 'BOOLEAN' ? true : v.type === 'FLOAT' ? 0 : v.type === 'COLOR' ? { c: '#000000', a: 1 } : '' })}
              />,
            )}
            {a.variable &&
              store.vars.find((v) => v.id === a.variable) &&
              (() => {
                const ty = store.vars.find((v) => v.id === a.variable)!.type;
                if (ty === 'COLOR') return row('Value', <ColourValueField value={a.value} swatches={swatches} onChange={(v) => onChange({ ...a, value: v, expr: undefined })} />);
                const shown = a.expr ?? (isColorValue(a.value) ? '' : typeof a.value === 'string' ? (a.value ? JSON.stringify(a.value) : '') : typeof a.value === 'object' ? '' : String(a.value));
                return row(
                  'Value',
                  <ExprField
                    name="set-value"
                    store={store}
                    expr={shown}
                    prefix="to"
                    type={ty}
                    onCommit={(e) => {
                      // a plain literal is also kept as the value (what Figma's file and older players read)
                      const lit = exprVars(e).length ? undefined : evalExpr(e, () => undefined);
                      const v = ty === 'FLOAT' ? Number(lit ?? 0) : ty === 'BOOLEAN' ? lit === true : String(lit ?? '');
                      onChange({ ...a, expr: e, value: lit === undefined ? a.value : v });
                    }}
                  />,
                );
              })()}
          </>
        ) : (
          <span className="text-[11px] text-[#8c8c8c]">No variables in this file yet.</span>
        ))}
      {a.type === 'SET_VARIABLE_MODE' &&
        (() => {
          const cols = store?.collections ?? [];
          const col = cols.find((c) => c.id === a.collection);
          return (
            <>
              {row(
                'Collection',
                <PMenu name="mode-collection" value={a.collection} placeholder="Choose collection" groups={[{ items: cols.map((c) => ({ value: c.id, label: c.name })) }]} onPick={(v) => onChange({ ...a, collection: v, mode: v === a.collection ? a.mode : (cols.find((c) => c.id === v)?.modes[0]?.id ?? '') })} />,
              )}
              {col && row('Mode', <PMenu name="mode-mode" value={a.mode} placeholder="Choose mode" groups={[{ header: col.name, items: col.modes.map((m) => ({ value: m.id, label: m.name })) }]} onPick={(v) => onChange({ ...a, mode: v })} />)}
            </>
          );
        })()}
      {a.type === 'CONDITIONAL' && (
        <>
          {row('Condition', <ExprField name="condition" store={store} expr={conditionExpr(a)} prefix="if" autoOpen={fresh && !conditionExpr(a)} onCommit={(e) => onChange({ ...a, expr: e })} />)}
          {depth < 2 &&
            (['then', 'else'] as const).map((branch) => (
              <div key={branch} className="flex flex-col gap-1.5" data-branch={branch}>
                <div className="flex items-center justify-between text-[11px] text-[#8c8c8c]">
                  <span>{branch === 'then' ? 'Then' : 'Else'}</span>
                  <ActionMenu groups={BRANCH_GROUPS} exclude={['CONDITIONAL']} hideDisabled disabled={inSet ? undefined : { CHANGE_TO: CHANGE_TO_OFF }} align="right" trigger={<Plus size={13} />} title={`Add ${branch} action`} onPick={(k) => k && onChange({ ...a, [branch]: [...a[branch], actionOfKind(k)] })} />
                </div>
                <ReorderList
                  items={a[branch]}
                  onReorder={(list) => onChange({ ...a, [branch]: list })}
                  render={(sub, i, isNew) => <ActionEditor ctx={ctx} node={node} a={sub} depth={depth + 1} fresh={isNew} onChange={(na) => onChange({ ...a, [branch]: a[branch].map((x, j) => (j === i ? na : x)) })} onRemove={() => onChange({ ...a, [branch]: a[branch].filter((_, j) => j !== i) })} />}
                />
              </div>
            ))}
        </>
      )}
    </div>
  );
}

/** Actions in order, reordered by dragging their grip (Figma); the last one added is marked new. */
function ReorderList({ items, onReorder, render }: { items: PAction[]; onReorder: (list: PAction[]) => void; render: (a: PAction, i: number, isNew: boolean) => ReactNode }) {
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const count = useRef(items.length);
  const grew = items.length > count.current;
  useEffect(() => {
    count.current = items.length;
  }, [items.length]);
  return (
    <div className="flex flex-col gap-1.5">
      {items.map((a, i) => (
        <div
          key={i}
          data-reorder-item={i}
          className="relative"
          style={{ boxShadow: over === i && drag !== null && drag !== i ? `inset 0 ${drag < i ? -2 : 2}px 0 #0D99FF` : undefined, opacity: drag === i ? 0.5 : 1 }}
          onDragOver={(e) => drag !== null && (e.preventDefault(), setOver(i))}
          onDrop={(e) => {
            e.preventDefault();
            if (drag === null || drag === i) return (setDrag(null), setOver(null));
            const list = [...items];
            const [m] = list.splice(drag, 1);
            list.splice(i, 0, m);
            setDrag(null);
            setOver(null);
            onReorder(list);
          }}
        >
          {items.length > 1 && (
            <span draggable data-reorder-grip title="Drag to reorder" className="absolute -left-2.5 top-2.5 z-10 cursor-grab text-[10px] leading-none text-[#6b6b6b] hover:text-white" onDragStart={(e) => (e.dataTransfer.setData('text/plain', String(i)), e.dataTransfer.setDragImage((e.currentTarget.parentElement as HTMLElement) ?? e.currentTarget, 8, 8), setDrag(i))} onDragEnd={() => (setDrag(null), setOver(null))}>
              ⋮⋮
            </span>
          )}
          {render(a, i, grew && i === items.length - 1)}
        </div>
      ))}
    </div>
  );
}

const ACTION_ICONS: Record<ActionKind, typeof ArrowRight> = {
  NAVIGATE: ArrowRight,
  CHANGE_TO: Repeat,
  BACK: Undo2,
  SCROLL_TO: Anchor,
  URL: Link2,
  OVERLAY: Layers,
  SWAP: ArrowLeftRight,
  CLOSE: SquareX,
  SET_VARIABLE: Variable,
  SET_VARIABLE_MODE: ToggleLeft,
  CONDITIONAL: GitBranch,
  PLAY_PAUSE: Play,
  SET_PLAYHEAD: Clapperboard,
};
export const actionIcon = (k: ActionKind | null) => (k ? ACTION_ICONS[k] : Ban);

/** Figma's action list: a grouped menu with icons, opened from the Action field (showing the current action, None
 *  first) or from a +. Change to is disabled outside a component set (and left out of a branch's list). */
export function ActionMenu({
  value,
  onPick,
  trigger,
  title = 'Add action',
  align = 'left',
  groups = MENU_GROUPS,
  allowNone,
  disabled,
  hideDisabled,
  exclude,
}: {
  value?: ActionKind | null;
  onPick: (k: ActionKind | null) => void;
  trigger?: ReactNode;
  title?: string;
  align?: 'left' | 'right';
  groups?: ActionGroup[];
  allowNone?: boolean;
  disabled?: Partial<Record<ActionKind, string>>;
  hideDisabled?: boolean;
  exclude?: ActionKind[];
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const cur = ACTION_KINDS.find((k) => k.kind === value);
  const Icon = actionIcon(cur?.kind ?? null);
  const visible = (k: ActionKind) => !exclude?.includes(k) && !(hideDisabled && disabled?.[k]);
  return (
    <div className="relative min-w-0">
      {trigger ? (
        <button ref={btn} type="button" data-action-menu-trigger className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title={title} aria-label={title} onClick={() => setAt(at ? null : btn.current!.getBoundingClientRect())}>
          {trigger}
        </button>
      ) : (
        <button ref={btn} type="button" data-action-menu-trigger className="flex h-7 w-full min-w-0 items-center gap-1.5 rounded-[5px] border border-transparent px-2 text-left text-[11px] text-white hover:border-[#4a4a4a]" style={{ background: C.field, borderColor: at ? '#0D99FF' : undefined }} onClick={() => setAt(at ? null : btn.current!.getBoundingClientRect())}>
          <Icon size={12} className="shrink-0 text-[#b3b3b3]" />
          <span className="min-w-0 flex-1 truncate">{cur?.label ?? 'None'}</span>
          <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
        </button>
      )}
      {at && (
        <Floating anchor={align === 'right' ? new DOMRect(at.right - 220, at.top, 220, at.height) : at} close={() => setAt(null)} width={220} label="action-menu">
          <div data-action-menu className="py-1.5 text-[11px]">
            {allowNone && (
              <div className="mb-1.5 border-b border-white/10 pb-1.5">
                <button type="button" data-action-none className={`mx-1.5 flex h-6 w-[calc(100%-12px)] items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left hover:bg-[#0d99ff] hover:text-white ${!cur ? 'text-white' : ''}`} onClick={() => (setAt(null), onPick(null))}>
                  <span className="grid w-3 shrink-0 place-items-center">{!cur && <Check size={11} />}</span>
                  <Ban size={13} className="shrink-0" />
                  <span className="flex-1">None</span>
                </button>
              </div>
            )}
            {groups.map((g, gi) => {
              const ks = ACTION_KINDS.filter((k) => k.group === g && visible(k.kind));
              if (!ks.length) return null;
              return (
                <div key={g} className={gi ? 'mt-1.5 border-t border-white/10 pt-1.5' : ''}>
                  {ks.map((k) => {
                    const KIcon = ACTION_ICONS[k.kind];
                    const off = disabled?.[k.kind];
                    return (
                      <button
                        key={k.kind}
                        type="button"
                        disabled={!!off}
                        title={off}
                        aria-disabled={!!off}
                        className={`mx-1.5 flex h-6 w-[calc(100%-12px)] items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left ${off ? 'cursor-default text-[#6b6b6b]' : 'hover:bg-[#0d99ff] hover:text-white'} ${k.kind === value ? 'text-white' : ''}`}
                        onClick={() => !off && (setAt(null), onPick(k.kind))}
                      >
                        <span className="grid w-3 shrink-0 place-items-center">{k.kind === value && <Check size={11} />}</span>
                        <KIcon size={13} className="shrink-0" />
                        <span className="flex-1">{k.label}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </Floating>
      )}
    </div>
  );
}

/** One row of the Interaction card: label, control, and a slot for a remove button so every control lines up. */
export const CARD_ROW = 'grid grid-cols-[84px_1fr_22px] items-center gap-x-2 text-[11px] text-[#e6e6e6]';

/** Figma's floating "Interaction" card: the details of one connection, shown on the canvas beside it and movable by its header. */
export function InteractionCard({
  ctx,
  node,
  r,
  onChange,
  onRemove,
  onClose,
  onHeaderPointerDown,
  selected,
  maxHeight,
}: {
  ctx: EditorCtx;
  node: BNode;
  r: Reaction;
  /** the room below the card on the canvas: it scrolls inside that (Figma) */
  maxHeight?: number;
  onChange: (r: Reaction) => void;
  onRemove: () => void;
  onClose: () => void;
  onHeaderPointerDown?: (e: React.PointerEvent) => void;
  /** several connections selected together: how many, their shared destination (or mixed), and how to retarget them all */
  selected?: { count: number; destination: string | null; mixed: boolean; options: { value: string; label: string }[]; onRetarget: (dst: string) => void };
}) {
  const inSet = setOfLayer(ctx.store.doc, node.id);
  return (
    <div data-interaction-card className="flex max-h-[calc(100vh-140px)] w-[320px] flex-col rounded-[10px] bg-[#2c2c2c] text-[#e6e6e6] shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={maxHeight ? { maxHeight: Math.max(240, maxHeight) } : undefined} onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex h-9 shrink-0 cursor-grab select-none items-center gap-0.5 border-b border-[#3a3a3a] pl-3 pr-1.5 text-[12px] font-semibold active:cursor-grabbing" data-card-handle onPointerDown={onHeaderPointerDown}>
        <span className="flex-1">Interaction</span>
        <div onPointerDown={(e) => e.stopPropagation()} className="flex items-center gap-0.5">
          <ActionMenu align="right" title="Create action" disabled={inSet ? undefined : { CHANGE_TO: CHANGE_TO_OFF }} trigger={<Plus size={14} />} onPick={(k) => k && onChange({ ...r, actions: [...r.actions, actionOfKind(k)] })} />
          <button className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="Close (Esc)" aria-label="Close" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
      </div>
      {selected && selected.count > 1 && (
        <div className="border-b border-[#3a3a3a] px-3 py-2">
          <div className={CARD_ROW}>
            <span>{selected.count} connections</span>
            <Select value={selected.destination ?? ''} mixed={selected.mixed} options={selected.options} onChange={(v) => selected.onRetarget(v)} />
            <span />
          </div>
        </div>
      )}
      <div className="min-h-0 overflow-auto px-3 py-2">
        <ReactionEditor ctx={ctx} node={node} r={r} open bare onOpen={() => {}} onChange={onChange} onRemove={onRemove} />
      </div>
    </div>
  );
}

function ReactionEditor({ ctx, node, r, open, bare, onOpen, onChange, onRemove }: { ctx: EditorCtx; node: BNode; r: Reaction; open: boolean; bare?: boolean; onOpen: () => void; onChange: (r: Reaction) => void; onRemove: () => void }) {
  const doc = ctx.store.doc;
  const t = r.trigger;
  const [capturing, setCapturing] = useState(false);
  const inSet = setOfLayer(doc, node.id);
  const first = r.actions[0];
  const FirstIcon = actionIcon(first ? kindOf(first) : null);
  const target = first ? (first.type === 'NODE' || first.type === 'MEDIA' ? (first.destination && doc.nodes[first.destination]?.name) || 'None' : first.type === 'SET_VARIABLE' ? 'Set variable' : ACTION_KINDS.find((k) => k.kind === kindOf(first))?.label) : 'None';
  return (
    <div className="rounded-[6px]">
      {bare && (
        <style>{`[data-interaction-card] .proto-row{display:grid;grid-template-columns:84px 1fr 22px;align-items:center;column-gap:8px}[data-interaction-card] .proto-row>:nth-child(2):last-child{grid-column:2/4}[data-interaction-card] .proto-action{border:0!important;padding:8px 0 0;margin-top:4px;border-top:1px solid #3a3a3a!important;border-radius:0}[data-interaction-card] .proto-action .proto-action{border-top:0!important;padding-left:12px;border-left:1px solid #3a3a3a!important}`}</style>
      )}
      {!bare && (
        // Figma's interaction row: trigger, the action's icon, its target — a click opens the floating card
        <div data-interaction-row={r.id} className="group flex h-7 items-center gap-1.5 rounded-[5px] border px-1.5 text-[11px] text-[#e6e6e6] hover:bg-[#383838]" style={{ borderColor: open ? '#0D99FF' : 'transparent', background: open ? 'rgba(13,153,255,0.12)' : undefined }}>
          <button className="flex min-w-0 flex-1 items-center gap-1.5 text-left" onClick={onOpen}>
            <span className="w-[64px] shrink-0 truncate">{TRIGGER_SHORT[t.type]}</span>
            <FirstIcon size={12} className="shrink-0 text-[#b3b3b3]" />
            <span className="min-w-0 truncate">{target}</span>
            {r.actions.length > 1 && <span className="shrink-0 text-[#8c8c8c]">+{r.actions.length - 1}</span>}
            <span className="sr-only">{summary(doc, r)}</span>
          </button>
          <span className="opacity-0 group-hover:opacity-100">
            <RemoveBtn title="Remove interaction" onClick={onRemove} />
          </span>
        </div>
      )}
      {open && bare && (
        <div className="flex flex-col gap-2 pb-2 pt-1">
          <div className={PROTO_ROW}>
            <span>Trigger</span>
            <TriggerField value={t.type} onPick={(v) => onChange({ ...r, trigger: { type: v, ...(v === 'AFTER_TIMEOUT' ? { timeout: t.timeout ?? 0.8 } : {}), ...(t.delay && ['MOUSE_ENTER', 'MOUSE_LEAVE', 'MOUSE_DOWN', 'MOUSE_UP'].includes(v) ? { delay: t.delay } : {}), ...(v === 'ON_KEY_DOWN' && t.keys ? { keys: t.keys } : {}) } })} />
          </div>
          {t.type === 'AFTER_TIMEOUT' && (
            <div className={PROTO_ROW}>
              <span>Delay</span>
              <NumField value={Math.round((t.timeout ?? 0) * 1000)} suffix="ms" decimals={0} step={100} min={0} max={60000} onChange={(v) => onChange({ ...r, trigger: { ...t, timeout: v / 1000 } })} />
            </div>
          )}
          {['MOUSE_ENTER', 'MOUSE_LEAVE', 'MOUSE_DOWN', 'MOUSE_UP'].includes(t.type) && (
            <div className={PROTO_ROW}>
              <span>Delay</span>
              <NumField value={Math.round((t.delay ?? 0) * 1000)} suffix="ms" decimals={0} step={50} min={0} max={10000} onChange={(v) => onChange({ ...r, trigger: { ...t, delay: v / 1000 } })} />
            </div>
          )}
          {t.type === 'ON_KEY_DOWN' && (
            <div className={PROTO_ROW}>
              <span>Key</span>
              <button
                className="h-7 rounded-[5px] px-2 text-left text-[11px]"
                data-key-capture={capturing ? '' : undefined}
                style={{ background: capturing ? '#0D99FF' : C.field, color: '#fff' }}
                onClick={() => setCapturing(true)}
                onBlur={() => setCapturing(false)}
              >
                {capturing ? 'Press a key…' : t.keys?.length ? keyChordLabel(t.keys) : 'Any key'}
              </button>
              {capturing && <KeyRecorder onKeys={(keys) => (onChange({ ...r, trigger: { ...t, keys } }), setCapturing(false))} />}
            </div>
          )}
          {r.actions.length === 0 && (
            <div className="proto-action flex flex-col gap-1.5" data-action-kind="NONE">
              <div className="proto-row grid grid-cols-[1fr_1.3fr] items-center gap-2 text-[11px] text-[#e6e6e6]">
                <span>Action</span>
                <ActionMenu value={null} allowNone disabled={inSet ? undefined : { CHANGE_TO: CHANGE_TO_OFF }} onPick={(k) => k && onChange({ ...r, actions: [actionOfKind(k)] })} />
              </div>
            </div>
          )}
          <ReorderList
            items={r.actions}
            onReorder={(list) => onChange({ ...r, actions: list })}
            render={(a, i, isNew) => <ActionEditor ctx={ctx} node={node} a={a} fresh={isNew || (r.actions.length === 1 && i === 0 && isEmptyAction(a))} onChange={(na) => onChange({ ...r, actions: r.actions.map((x, j) => (j === i ? na : x)) })} onRemove={() => onChange({ ...r, actions: r.actions.filter((_, j) => j !== i) })} />}
          />
        </div>
      )}
    </div>
  );
}

/** an action that still needs its target (so the card opens the picker for it, as Figma does) */
const isEmptyAction = (a: PAction) => (a.type === 'NODE' || a.type === 'MEDIA' ? !a.destination : a.type === 'SET_VARIABLE' ? !a.variable : a.type === 'CONDITIONAL' ? !conditionExpr(a) : false);

function PrototypeTab({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const doc = st.doc;
  // the interaction whose floating card is open (the canvas mounts the card; the panel row shows it highlighted)
  const pui = useProtoUI();
  const n = st.selection.length === 1 ? doc.nodes[st.selection[0]] : null;
  const screens = screensOf(doc, st.pageId);
  const page = doc.pages.find((p) => p.id === st.pageId);
  // a flow lives on its starting frame (so copying the frame, to Figma or back, carries it)
  const flows = screens.filter((s) => doc.nodes[s].flow).map((s) => ({ start: s, name: doc.nodes[s].flow!, description: doc.nodes[s].flowDescription }));
  // Figma: with a frame selected the section is that frame's starting point; with nothing selected it lists the page's flows
  const own = n && screens.includes(n.id) ? flows.filter((f) => f.start === n.id) : flows;
  const screenOpts = screens.map((s) => ({ value: s, label: doc.nodes[s].name }));
  const copyLink = (start: string) => {
    const id = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[1] ?? '';
    const url = `${window.location.origin}${window.location.pathname}#/board/${id}?present=${start}`;
    void navigator.clipboard?.writeText(url).catch(() => {});
    ctx.toast('Copied link to flow');
  };
  const moveFlow = (from: string, to: string) =>
    st.edit((d) => {
      if (from === to) return;
      const f = d.get(from);
      if (!f) return;
      const name = f.flow;
      const desc = f.flowDescription;
      setProps(d, from, { flow: undefined, flowDescription: undefined });
      setProps(d, to, { flow: name, flowDescription: desc });
    });
  const ownFlow = n && screens.includes(n.id) && n.flow ? n : null;
  const flowsSection = (
    <Section
      title={n ? 'Flow starting point' : 'Flows'}
      actions={
        ownFlow ? (
          <FlowHeadingActions onCopy={() => copyLink(ownFlow.id)} onRemove={() => st.edit((d) => setProps(d, ownFlow.id, { flow: undefined, flowDescription: undefined }))} />
        ) : n && screens.includes(n.id) ? (
          <AddBtn title="Add starting point" onClick={() => st.edit((d) => setProps(d, n.id, { flow: `Flow ${flows.length + 1}` }))} />
        ) : undefined
      }
    >
      {own.length === 0 && !(n && screens.includes(n.id)) && <div className="text-[11px] leading-relaxed text-[#8c8c8c]">No flows yet. Connect two frames, or select a top-level frame and add a starting point.</div>}
      {own.map((f) => (
        <div key={f.start} className="flex items-center gap-1">
          {!n && <Play size={11} className="shrink-0 text-[#b3b3b3]" />}
          <div className="min-w-0 flex-1">
            <FlowRow
              name={f.name}
              start={f.start}
              description={f.description}
              screens={screenOpts.filter((o) => o.value === f.start || !doc.nodes[o.value].flow)}
              onRename={(v) => st.edit((d) => setProps(d, f.start, { flow: v }))}
              onMove={(to) => (moveFlow(f.start, to), n && st.setSelection([to]))}
              onDescribe={(v) => st.edit((d) => setProps(d, f.start, { flowDescription: v.trim() ? v : undefined }))}
            />
          </div>
          {!n && <FlowHeadingActions onCopy={() => copyLink(f.start)} onRemove={() => st.edit((d) => setProps(d, f.start, { flow: undefined, flowDescription: undefined }))} />}
        </div>
      ))}
    </Section>
  );
  if (!n) {
    const proto = page?.proto ?? {};
    const setProto = (p: NonNullable<BPage['proto']>) =>
      st.edit((d) => {
        const pg = d.page(st.pageId);
        if (pg) pg.proto = { ...pg.proto, ...p };
      });
    return (
      <>
        <Section title="Prototype settings">
          <DeviceSettings proto={proto} setProto={setProto} />
        </Section>
        {flowsSection}
      </>
    );
  }
  const reactions = reactionsOf(n);
  const write = (rs: Reaction[]) => st.edit((d) => setProps(d, n.id, { reactions: rs.length ? rs : undefined, link: undefined, linkMode: undefined }));
  const isScreen = screens.includes(n.id);
  return (
    <>
      {isScreen && flowsSection}
      <Section
        title="Interactions"
        actions={
          <AddBtn
            title="Add interaction"
            onClick={() => {
              // Figma: On click with Action None, its floating card open
              const r = newInteraction();
              write([...reactions, r]);
              protoUI.focus(r.id);
            }}
          />
        }
      >
        {reactions.map((r) => (
          <ReactionEditor key={r.id} ctx={ctx} node={n} r={r} open={pui.focus === r.id} onOpen={() => protoUI.focus(pui.focus === r.id ? null : r.id)} onChange={(nr) => write(reactions.map((x) => (x.id === r.id ? nr : x)))} onRemove={() => (write(reactions.filter((x) => x.id !== r.id)), pui.focus === r.id && protoUI.focus(null))} />
        ))}
      </Section>
      {doc.nodes[n.parent]?.overflow && doc.nodes[n.parent].overflow !== 'NONE' && (
        <Section title="Position when scrolling">
          <div data-scroll-behavior className={PROTO_ROW}>
            <span>Position</span>
            <Select
              value={n.scrollBehavior ?? 'SCROLLS'}
              options={[
                { value: 'SCROLLS', label: 'Scroll with parent' },
                { value: 'FIXED', label: 'Fixed' },
                { value: 'STICKY', label: 'Sticky' },
              ]}
              onChange={(v) => st.edit((d) => setProps(d, n.id, { scrollBehavior: v === 'SCROLLS' ? undefined : (v as 'FIXED' | 'STICKY') }))}
            />
          </div>
        </Section>
      )}
      {isFrameish(n) && (
        <Section title="Scroll behavior">
          <div className={PROTO_ROW}>
            <span>Overflow</span>
            <Select
              value={n.overflow ?? 'NONE'}
              options={[
                { value: 'NONE', label: 'No scrolling' },
                { value: 'HORIZONTAL', label: 'Horizontal' },
                { value: 'VERTICAL', label: 'Vertical' },
                { value: 'BOTH', label: 'Both directions' },
              ]}
              onChange={(v) => st.edit((d) => setProps(d, n.id, { overflow: v === 'NONE' ? undefined : v }))}
            />
          </div>
        </Section>
      )}
      <div className="px-2 py-2">
        <button className="h-8 w-full rounded-[6px] border border-[#444] text-[11px] text-[#e6e6e6] hover:bg-[#383838]" onClick={() => st.setSelection([])}>
          Show prototype settings
        </button>
      </div>
    </>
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

/** "Add a bar": a searchable list grouped by what the bar is, each row tagged with its platform. */
type BarPlatform = NonNullable<BarSpec['platform']>;
/** One monochrome mark per platform, the same in every row (law of similarity): the Apple and Android logos (simple-icons,
 *  one currentColor path on a 24-unit box) and lucide's Globe for the web, so the mark names the platform at a glance and
 *  the word beside it confirms. `hint` feeds the search: "iphone" finds the iOS rows. */
const BAR_PLATFORMS: { id: 'All' | BarPlatform; hint: string }[] = [
  { id: 'All', hint: '' },
  { id: 'iOS', hint: 'iphone apple notch safe area' },
  { id: 'Android', hint: 'material google' },
  { id: 'Web', hint: 'website site desktop browser' },
];
const BRAND_PATH: Partial<Record<BarPlatform, string>> = { iOS: siApple.path, Android: siAndroid.path };
/** The row's mark: the platform's logo, or a clock for a bar copied from this file. Drawn a touch smaller than lucide's
 *  stroke icons because a filled logo carries more ink than an outline at the same size. */
function PlatformMark({ platform, size = 14, className }: { platform?: BarPlatform; size?: number; className?: string }) {
  const d = platform && BRAND_PATH[platform];
  if (d)
    return (
      <svg width={size - 1} height={size - 1} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`shrink-0 ${className ?? ''}`}>
        <path d={d} />
      </svg>
    );
  const Icon = platform === 'Web' ? Globe : History;
  return <Icon size={size} aria-hidden className={`shrink-0 ${className ?? ''}`} />;
}
/** Group order follows a screen top to bottom; the file's own bars come first because they are the likeliest repeat. */
const BAR_ROLES = ['In this file', 'Status bar', 'Navigation', 'Title', 'Header', 'Tab bar'];
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, '');

function BarPicker({ doc, onPick }: { doc: BoardDoc; onPick: (b: BarSpec) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [platform, setPlatform] = useState<'All' | BarPlatform>('All');
  const [hi, setHi] = useState(0);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number; w: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const presets = BAR_GROUPS.flatMap((g) => g.bars);
  // a bar in the file that is exactly a preset (same name, same height) stays in its preset group only
  const used = useMemo(() => barsInFile(doc).filter((u) => !presets.some((p) => p.name === u.name && p.h === u.h)), [doc]); // eslint-disable-line react-hooks/exhaustive-deps
  const all: BarSpec[] = [...used, ...presets];
  const needle = squash(q);
  const hint = (b: BarSpec) => BAR_PLATFORMS.find((p) => p.id === b.platform)?.hint ?? '';
  // the filter narrows the presets, never the person's own bars: a copied bar has no platform and passes every filter
  // a query matches squashed ("navbar" finds "Nav bar") or word by word in any order ("ios nav" finds the iOS nav bar)
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (b: BarSpec) => squash(`${b.label} ${b.name} ${b.role ?? ''} ${b.platform ?? ''} ${hint(b)} ${b.at} ${b.h}`);
  const hitIn = (b: BarSpec, p: 'All' | BarPlatform) => (p === 'All' || b.kind === 'copy' || b.platform === p) && (!needle || hay(b).includes(needle) || words.every((w) => hay(b).includes(w)));
  const hit = (b: BarSpec) => hitIn(b, platform);
  const groups = BAR_ROLES.map((r) => ({ role: r, bars: all.filter((b) => (b.role ?? 'In this file') === r && hit(b)) })).filter((g) => g.bars.length);
  const flat = groups.flatMap((g) => g.bars);
  // each tab says what it would show for the current query before you click it (B's counts, borrowed)
  const tabCount = (p: 'All' | BarPlatform) => all.filter((b) => hitIn(b, p)).length;
  const close = (refocus = true) => {
    setOpen(false);
    setQ('');
    setHi(0);
    if (refocus) triggerRef.current?.focus();
  };
  const pick = (b: BarSpec) => {
    onPick(b);
    close(false);
  };
  const setFilter = (p: 'All' | BarPlatform) => {
    setPlatform(p);
    setHi(0);
  };
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-bar-option][data-index="${hi}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [hi]);
  // the bar's own name only when it says more than the group heading ("Top app bar" under Navigation; not "Status bar" under Status bar)
  const detail = (b: BarSpec) => (b.platform && b.label.toLowerCase() !== (b.role ?? '').toLowerCase() ? b.label : null);
  const W = 272;
  // Fixed frame: the card's height is set once, when it opens, from the unfiltered All list, and then never changes, for
  // any filter, query or empty state. Its top edge, search and tabs stay under the pointer; rows sit at the top of the list
  // with quiet space below, and the footer count says what is showing. Chrome: search 36 + tabs 40 + footer 28.
  // The cap is the old 512 plus the footer, so the list keeps its old view: with the file's bars on top, the Tab bar
  // heading and its first row show and the next row is cut half-way (a peek that says "more below").
  const MAX_H = 540;
  const CHROME_H = 36 + 40 + 28;
  const allListH = () => {
    const roles = BAR_ROLES.filter((r) => all.some((b) => (b.role ?? 'In this file') === r));
    return 8 + roles.length * (24 + 4) + all.length * 28; // py-1, each group's 24px heading and 4px tail, 28px rows
  };
  const [frameH, setFrameH] = useState(0);
  const [more, setMore] = useState(false);
  const pointer = useRef('');
  const measure = () => {
    const el = listRef.current;
    setMore(!!el && el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  };
  useEffect(() => {
    if (open) measure();
  }, [open, q, platform, anchor]); // eslint-disable-line react-hooks/exhaustive-deps
  const below = anchor ? window.innerHeight - anchor.bottom - 12 : 0;
  const flip = !!anchor && below < 280 && anchor.top > below;
  const maxH = anchor ? Math.min(MAX_H, flip ? anchor.top - 12 : below) : MAX_H;
  const cardH = Math.min(maxH, frameH);
  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-add-bar
        className="flex h-7 w-full items-center gap-1.5 rounded-[5px] border border-transparent px-2 text-left text-[11px] text-white outline-none hover:border-[#4a4a4a] focus-visible:border-[#0D99FF]"
        style={{ background: C.field, ...(open ? { borderColor: C.blue } : {}) }}
        onClick={(ev) => {
          const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
          setAnchor({ x: r.left, top: r.top, bottom: r.bottom, w: r.width });
          setFrameH(CHROME_H + allListH());
          setHi(0);
          setOpen((o) => !o);
        }}
      >
        <Plus size={12} className="text-[#b3b3b3]" />
        <span className="flex-1">Add a bar…</span>
        <ChevronDown size={11} className="text-[#b3b3b3]" />
      </button>
      {open && anchor && (
        <>
          <div className="fixed inset-0 z-[70]" onPointerDown={(ev) => (ev.stopPropagation(), close(false))} />
          <div
            data-bar-picker
            className="fixed z-[71] flex flex-col overflow-hidden rounded-[8px] bg-[#1e1e1e] text-[12px] text-[#e6e6e6] shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
            style={{ left: Math.max(8, Math.min(anchor.x + anchor.w - W, window.innerWidth - W - 8)), ...(flip ? { bottom: window.innerHeight - anchor.top + 4 } : { top: anchor.bottom + 4 }), width: W, height: cardH }}
            onPointerDown={(ev) => ev.stopPropagation()}
          >
            <label className="flex h-9 shrink-0 items-center gap-2 border-b border-white/10 px-3">
              <Search size={13} className="shrink-0 text-[#8c8c8c]" />
              <input
                autoFocus
                aria-label="Search bars"
                className="w-full bg-transparent text-[12px] text-white outline-none"
                value={q}
                onChange={(ev) => (setQ(ev.target.value), setHi(0))}
                onKeyDown={(ev) => {
                  ev.stopPropagation();
                  if (ev.key === 'ArrowDown') (ev.preventDefault(), setHi((i) => Math.min(i + 1, flat.length - 1)));
                  else if (ev.key === 'ArrowUp') (ev.preventDefault(), setHi((i) => Math.max(i - 1, 0)));
                  else if (ev.key === 'Home') (ev.preventDefault(), setHi(0));
                  else if (ev.key === 'End') (ev.preventDefault(), setHi(flat.length - 1));
                  else if (ev.key === 'Enter') {
                    const b = flat[hi] ?? flat[0];
                    if (b) pick(b);
                  } else if (ev.key === 'Escape' || ev.key === 'Tab') (ev.preventDefault(), close());
                }}
              />
              {q && (
                <button type="button" className="grid size-5 shrink-0 place-items-center rounded text-[#8c8c8c] hover:bg-[#3a3a3a] hover:text-white" aria-label="Clear search" onMouseDown={(ev) => ev.preventDefault()} onClick={() => (setQ(''), setHi(0))}>
                  <X size={12} />
                </button>
              )}
            </label>
            <div className="flex h-10 shrink-0 flex-col justify-center border-b border-white/10 px-2" onMouseDown={(ev) => ev.preventDefault()}>
              <Seg>
                {BAR_PLATFORMS.map((p) => (
                  <SegBtn key={p.id} active={platform === p.id} onClick={() => setFilter(p.id)} title={p.id === 'All' ? 'All platforms' : p.id}>
                    <span className="flex items-center gap-1 text-[11px]">
                      {p.id !== 'All' && <PlatformMark platform={p.id} size={12} />}
                      {p.id}
                      <span data-bar-count className={`text-[10px] tabular-nums ${platform === p.id ? 'text-[#b3b3b3]' : 'text-[#8c8c8c]'}`}>
                        {tabCount(p.id)}
                      </span>
                    </span>
                  </SegBtn>
                ))}
              </Seg>
            </div>
            <div className="relative flex min-h-0 flex-1 flex-col">
            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto py-1" onScroll={measure}>
              {groups.length === 0 && (
                <div className="px-3 py-2 text-[11px] leading-[18px] text-[#8c8c8c]">
                  <div>
                    No {platform === 'All' ? '' : `${platform} `}bar matches “{q.trim()}”.
                  </div>
                  <div>Try iOS, Android, Web, or a height like 44.</div>
                </div>
              )}
              {groups.map((g) => (
                <div key={g.role} className="pb-1">
                  <div className="flex h-6 items-center px-3 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#8c8c8c]">{g.role}</div>
                  {g.bars.map((b) => {
                    const i = flat.indexOf(b);
                    const on = i === hi;
                    const sub = detail(b);
                    return (
                      <button
                        key={`${b.kind}-${b.sourceId ?? b.label}-${b.h}`}
                        type="button"
                        data-bar-option
                        data-index={i}
                        className={`flex h-7 w-full items-center gap-2 px-3 text-left ${on ? 'bg-[#0d99ff] text-white' : 'text-[#e6e6e6]'}`}
                        // follow the pointer only when it really moved: arrow keys scroll the list under a still pointer, and the
                        // enter/move events the browser sends after that scroll must not pull the highlight back
                        onMouseMove={(ev) => {
                          const at = `${ev.clientX},${ev.clientY}`;
                          if (at === pointer.current) return;
                          pointer.current = at;
                          if (i !== hi) setHi(i);
                        }}
                        onMouseDown={(ev) => ev.preventDefault()}
                        onClick={() => pick(b)}
                      >
                        <span className="grid w-[18px] shrink-0 place-items-center">
                          <PlatformMark platform={b.platform} className={on ? 'text-white' : 'text-[#b3b3b3]'} />
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          {b.platform ?? b.label}
                          {sub && <span className={`ml-1.5 text-[11px] ${on ? 'text-white/70' : 'text-[#b3b3b3]'}`}>{sub}</span>}
                        </span>
                        <span className={`shrink-0 text-[11px] tabular-nums ${on ? 'text-white/80' : 'text-[#8c8c8c]'}`}>{b.h}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            {more && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-[#1e1e1e] to-transparent" />}
            </div>
            <div data-bar-footer aria-live="polite" className="flex h-7 shrink-0 items-center border-t border-white/10 px-3 text-[11px] text-[#8c8c8c]">
              {platform === 'All' && !needle ? (
                <span>{all.length} bars</span>
              ) : (
                <span>
                  <span className="font-medium text-[#e6e6e6] tabular-nums">{flat.length}</span> of {all.length}
                  {platform !== 'All' && ` · ${platform}`}
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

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
  // a bar comes with its content (time and status glyphs, a title and back link, tabs…), not as an empty frame
  const addBar = (b: BarSpec) => {
    const id = st.edit((d) => buildBar(d, n.id, b));
    if (id) st.setSelection([id]);
  };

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
      <Sub>Per row → item width</Sub>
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
      <BarPicker doc={doc} onPick={addBar} />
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

/** Records a key chord as Figma does: modifiers held plus one key (Shift + K), Escape included. Listens on
 *  the window while recording; the Board and canvas leave keys alone while [data-key-capture] is present. */
function KeyRecorder({ onKeys }: { onKeys: (keys: string[]) => void }) {
  const done = useRef(onKeys);
  done.current = onKeys;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      // a modifier on its own waits for the key it modifies
      if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      const mods = [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta'].filter(Boolean) as string[];
      done.current([...mods, e.code]);
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, []);
  return null;
}

const MOD_LABEL: Record<string, string> = { Control: 'Ctrl', Alt: 'Alt', Shift: 'Shift', Meta: '⌘' };
/** "Shift + K", "Escape", "⌘ + Enter" */
export function keyChordLabel(keys: string[]): string {
  return keys.map((k) => MOD_LABEL[k] ?? k.replace(/^Key/, '').replace(/^Digit/, '')).join(' + ');
}
