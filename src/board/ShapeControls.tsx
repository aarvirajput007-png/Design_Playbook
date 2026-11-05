/** Figma's shape-specific inspector controls: polygon / star count and ratio, ellipse arc (start, sweep, ratio),
 *  the corner radius they take, a line's start / end points, and a group's forwarded child properties. */
import { useRef, type ReactNode } from 'react';
import { Columns3, LayoutGrid, Rows3, Shapes, SquareRoundCorner } from 'lucide-react';
import { runAction, type EditorCtx } from './actions';
import { BindNum } from './Bind';
import { descendants, setProps, type Draft } from './doc';
import { PMenu } from './ProtoControls';
import { CAPS, capsOf, isPartialArc, lineParts, type Cap } from './shapes';
import { NumField, Seg, SegBtn } from './ui';
import type { BNode, BoardDoc } from './types';

/** Live edits on a set of layers, one undo step per gesture (the Design panel's pattern). */
export function useApplyTo(ctx: EditorCtx, ids: string[]) {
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
  const set = (patch: Partial<BNode> | ((n: BNode) => Partial<BNode>)) => st.edit((d) => ids.forEach((id) => d.get(id) && setProps(d, id, typeof patch === 'function' ? patch(d.get(id)!) : patch)));
  const setLive = (patch: Partial<BNode> | ((n: BNode) => Partial<BNode>)) => live((d, n) => setProps(d, n.id, typeof patch === 'function' ? patch(n) : patch));
  return { set, setLive, commit };
}

/** A group passes these edits on to its layers (Figma forwards shared child properties): its leaf layers. */
export function forwardKids(doc: BoardDoc, nodes: BNode[]): BNode[] | null {
  if (!nodes.length || !nodes.every((n) => n.type === 'GROUP')) return null;
  const out: BNode[] = [];
  for (const g of nodes) for (const id of descendants(doc, g.id)) if (doc.nodes[id] && doc.nodes[id].type !== 'GROUP') out.push(doc.nodes[id]);
  return out;
}

const RADIUS_TYPES = ['RECTANGLE', 'FRAME', 'COMPONENT', 'INSTANCE', 'COMPONENT_SET', 'IMAGE', 'POLYGON', 'STAR', 'SECTION'];
/** Takes a corner radius: Figma's list, plus an ellipse once it is a partial arc. */
export const takesRadius = (n: BNode) => RADIUS_TYPES.includes(n.type) || isPartialArc(n);

/** The corner radius field for these layers (a group's forwarded layers included); disabled for a whole ellipse. */
export function RadiusField({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const ap = useApplyTo(ctx, nodes.map((n) => n.id));
  const n = nodes[0];
  if (!n) return <span />;
  if (nodes.some((x) => x.type === 'ELLIPSE' && !isPartialArc(x)) && !nodes.some(takesRadius))
    return <NumField label={<SquareRoundCorner size={11} />} title="Corner radius" value={0} disabled onChange={() => {}} />;
  const ok = nodes.filter(takesRadius);
  const m = ok[0] ?? n;
  const mixed = ok.some((x) => x.radius !== m.radius || !!x.radii);
  return <BindNum ctx={ctx} nodes={ok} k="radius" label={<SquareRoundCorner size={11} />} title="Corner radius" value={m.radius} mixed={mixed} min={0} onChange={(v) => ap.setLive((x) => (takesRadius(x) ? { radius: v, radii: undefined } : {}))} onCommit={ap.commit} />;
}

const CountIcon = ({ star }: { star?: boolean }) =>
  star ? (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M6 1v10M1.7 3.5l8.6 5M1.7 8.5l8.6-5" />
    </svg>
  ) : (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
      <circle cx="6" cy="1.6" r="1" />
      <circle cx="10.3" cy="4.8" r="1" />
      <circle cx="8.7" cy="10" r="1" />
      <circle cx="3.3" cy="10" r="1" />
      <circle cx="1.7" cy="4.8" r="1" />
    </svg>
  );
const RatioIcon = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
    <path d="M2 1.5 10 6 2 10.5 4.5 6Z" />
  </svg>
);
const ArcIcon = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
    <path d="M10 8.5A4.5 4.5 0 1 1 9.6 3.2" />
  </svg>
);

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Appearance's shape row: Count (polygon / star), Ratio (star), or Start / Sweep / Ratio (an ellipse arc).
 *  `nodes` may be a group's forwarded layers: values that differ show Mixed, an edit reaches each layer that has it. */
export function ShapeRow({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const polys = nodes.filter((n) => n.type === 'POLYGON' || n.type === 'STAR');
  const stars = nodes.filter((n) => n.type === 'STAR');
  const arcs = nodes.filter((n) => n.type === 'ELLIPSE' && !!n.arc);
  const apP = useApplyTo(ctx, polys.map((n) => n.id));
  const apS = useApplyTo(ctx, stars.map((n) => n.id));
  const apA = useApplyTo(ctx, arcs.map((n) => n.id));
  const out: ReactNode[] = [];
  if (polys.length) {
    const p0 = polys[0];
    const cnt = (x: BNode) => x.points ?? (x.type === 'STAR' ? 5 : 3);
    out.push(
      <div key="poly" data-shape-row="count" className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <NumField label={<CountIcon star={p0.type === 'STAR'} />} title="Count" value={cnt(p0)} mixed={polys.some((x) => cnt(x) !== cnt(p0))} min={3} max={60} decimals={0} onChange={(v) => apP.setLive({ points: Math.round(v) })} onCommit={apP.commit} />
        {stars.length ? (
          <NumField
            label={<RatioIcon />}
            title="Ratio"
            value={r1((stars[0].innerRadius ?? 0.382) * 100)}
            mixed={stars.some((x) => r1((x.innerRadius ?? 0.382) * 100) !== r1((stars[0].innerRadius ?? 0.382) * 100))}
            min={1}
            max={100}
            decimals={1}
            suffix="%"
            onChange={(v) => apS.setLive({ innerRadius: Math.round(Math.min(100, Math.max(0.1, v)) * 10) / 1000 })}
            onCommit={apS.commit}
          />
        ) : (
          <span />
        )}
        <span className="w-7" />
      </div>,
    );
  }
  if (arcs.length) {
    const a0 = arcs[0].arc!;
    const diff = (k: 'start' | 'sweep' | 'inner') => arcs.some((x) => x.arc![k] !== a0[k]);
    const setArc = (patch: Partial<NonNullable<BNode['arc']>>) => apA.setLive((x) => ({ arc: { ...(x.arc ?? { start: 0, sweep: 1, inner: 0 }), ...patch } }));
    out.push(
      <div key="arc" data-shape-row="arc" className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1">
        <NumField label={<ArcIcon />} title="Start" value={r1(a0.start)} mixed={diff('start')} suffix="°" decimals={1} onChange={(v) => setArc({ start: ((v % 360) + 360) % 360 })} onCommit={apA.commit} />
        <NumField title="Sweep" value={r1(a0.sweep * 100)} mixed={diff('sweep')} suffix="%" min={-100} max={100} decimals={1} onChange={(v) => setArc({ sweep: Math.max(-1, Math.min(1, v / 100)) })} onCommit={apA.commit} />
        <NumField title="Ratio" value={r1(a0.inner * 100)} mixed={diff('inner')} suffix="%" min={0} max={99.9} decimals={1} onChange={(v) => setArc({ inner: Math.max(0, Math.min(0.999, v / 100)) })} onCommit={apA.commit} />
        <span className="w-7" />
      </div>,
    );
  }
  return out.length ? <>{out}</> : null;
}

/* ---------- line start / end points ---------- */

function CapIcon({ cap, start }: { cap: Cap; start?: boolean }) {
  const p = lineParts(16, 1.5, start ? [cap, 'NONE'] : ['NONE', cap]);
  return (
    <svg width="26" height="12" viewBox="-5 -6 26 12" style={{ overflow: 'visible' }}>
      <g stroke="currentColor" fill="none" strokeWidth={1.5}>
        <path d={p.body} />
        {p.open && <path d={p.open} strokeLinejoin="round" strokeLinecap="round" />}
      </g>
      {p.solid && <path d={p.solid} fill="currentColor" />}
    </svg>
  );
}

/** Figma's Start point / End point menus under a line's stroke. */
export function LineEnds({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const ap = useApplyTo(ctx, nodes.map((n) => n.id));
  if (!nodes.length || !nodes.every((n) => n.type === 'LINE' || n.type === 'ARROW')) return null;
  const [s0, e0] = capsOf(nodes[0]);
  const mixS = nodes.some((n) => capsOf(n)[0] !== s0);
  const mixE = nodes.some((n) => capsOf(n)[1] !== e0);
  const groups = (start: boolean) => [
    { items: CAPS.slice(0, 3).map((c) => ({ value: c.value, label: c.label, icon: <CapIcon cap={c.value} start={start} /> })) },
    { items: CAPS.slice(3).map((c) => ({ value: c.value, label: c.label, icon: <CapIcon cap={c.value} start={start} /> })) },
  ];
  return (
    <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
      <div title="Start point" className="min-w-0">
        <PMenu name="line-start" value={mixS ? null : s0} label={mixS ? 'Mixed' : ' '} icon={mixS ? undefined : <CapIcon cap={s0} start />} width={200} groups={groups(true)} onPick={(v) => ap.set({ startCap: v === 'NONE' ? undefined : v })} />
      </div>
      <div title="End point" className="min-w-0">
        <PMenu name="line-end" value={mixE ? null : e0} label={mixE ? 'Mixed' : ' '} icon={mixE ? undefined : <CapIcon cap={e0} />} width={200} groups={groups(false)} onPick={(v) => ap.set((n) => ({ endCap: v === 'NONE' && n.type !== 'ARROW' ? undefined : v }))} />
      </div>
      <span className="w-7" />
    </div>
  );
}

/* ---------- a group's Layout row (Figma: freeform, or turn it into an auto layout frame) ---------- */

export function GroupLayout({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const st = ctx.store;
  const to = (layout: 'V' | 'H' | 'GRID') => {
    // the group becomes a frame with auto layout in that direction, keeping its layers where they flow
    runAction(ctx, 'arr.toFrame');
    const id = st.selRef.current[0] ?? n.id;
    runAction(ctx, 'lay.auto');
    const f = st.selRef.current[0] ?? id;
    st.edit((d) => d.get(f) && setProps(d, f, { layout, ...(layout === 'GRID' ? { gridCols: Math.max(1, Math.ceil(Math.sqrt(d.get(f)!.children.length))) } : {}) }));
  };
  const btn = (title: string, icon: ReactNode, on: boolean, run?: () => void) => (
    <SegBtn key={title} title={title} active={on} onClick={run}>
      {icon}
    </SegBtn>
  );
  return (
    <Seg>
      {btn('Freeform', <Shapes size={14} />, true)}
      {btn('Vertical layout', <Rows3 size={14} />, false, () => to('V'))}
      {btn('Horizontal layout', <Columns3 size={14} />, false, () => to('H'))}
      {btn('Grid', <LayoutGrid size={14} />, false, () => to('GRID'))}
    </Seg>
  );
}
