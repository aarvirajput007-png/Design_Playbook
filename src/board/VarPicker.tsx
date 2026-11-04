import { useState, type ReactNode } from 'react';
import { Check, ChevronRight, Hash, ToggleRight, Type } from 'lucide-react';
import type { EditorCtx } from './actions';
import { setProps } from './doc';
import { Popover } from './SystemPanel';
import { groupOf, isColor, leafOf, modeCtx, resolveVar, type ModeCtx, type VarStore, type Variable } from './vars';
import type { BNode } from './types';

/** The little type icon Figma shows next to a variable: square swatch for colour, # for numbers… */
export function VarIcon({ v, store, ctx, size = 14 }: { v: Variable; store: VarStore; ctx: ModeCtx; size?: number }) {
  if (v.type === 'COLOR') {
    const val = resolveVar(store, v.id, ctx);
    return <span className="shrink-0 rounded-[3px] ring-1 ring-white/20" style={{ width: size, height: size, background: isColor(val) ? val.c : '#888', opacity: isColor(val) ? Math.max(0.15, val.a) : 1 }} />;
  }
  const I = v.type === 'FLOAT' ? Hash : v.type === 'STRING' ? Type : ToggleRight;
  return <I size={size - 1} className="shrink-0 text-[#b3b3b3]" />;
}

export function valueText(store: VarStore, v: Variable, ctx: ModeCtx): string {
  const val = resolveVar(store, v.id, ctx);
  if (val === undefined) return '—';
  if (isColor(val)) return `${val.c.replace('#', '')}${val.a < 1 ? ` ${Math.round(val.a * 100)}%` : ''}`;
  return String(val);
}

/**
 * Figma's variable picker: everything that fits the property (type + scope), grouped by collection
 * and slash group, values shown for the layer's current mode.
 */
export function VariablePicker({
  ctx,
  anchor,
  close,
  title = 'Variables',
  fit,
  onPick,
  current,
  nodeId,
}: {
  ctx: EditorCtx;
  anchor: { x: number; y: number };
  close: () => void;
  title?: string;
  fit: (v: Variable) => boolean;
  onPick: (v: Variable) => void;
  current?: string;
  nodeId?: string;
}) {
  const store = ctx.store.doc.variables;
  const mctx = modeCtx(ctx.store.doc, nodeId ?? null, ctx.store.pageId);
  return (
    <Popover title={title} close={close} anchor={anchor} width={300}>
      {(q: string) => {
        if (!store || !store.vars.length)
          return (
            <div className="px-4 py-3 text-[12px] leading-relaxed text-[#b3b3b3]">
              No variables yet.
              <button className="mt-3 block h-8 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium text-white" onClick={() => (close(), window.dispatchEvent(new CustomEvent('board:variables', { detail: { kits: true } })))}>
                Open Variables
              </button>
            </div>
          );
        const s = q.toLowerCase();
        const list = store.vars.filter((v) => fit(v) && (!s || v.name.toLowerCase().includes(s) || valueText(store, v, mctx).toLowerCase().includes(s)));
        if (!list.length) return <div className="px-4 py-3 text-[12px] text-[#8c8c8c]">No variables fit this property{s ? ' or match the search' : ''}. Scopes decide where a variable can be used.</div>;
        return store.collections.map((col) => {
          const vs = list.filter((v) => v.collection === col.id);
          if (!vs.length) return null;
          const groups = [...new Set(vs.map((v) => groupOf(v.name)))];
          return (
            <div key={col.id} className="pb-1">
              <div className="px-4 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#9a9a9a]">{col.name}</div>
              {groups.map((g) => (
                <div key={g}>
                  {g && <div className="px-4 pb-0.5 pt-1.5 text-[11.5px] text-[#b3b3b3]">{g}</div>}
                  {vs
                    .filter((v) => groupOf(v.name) === g)
                    .map((v) => (
                      <button
                        key={v.id}
                        className="flex h-8 w-full items-center gap-2.5 px-4 text-left hover:bg-[#383838]"
                        style={{ background: current === v.id ? '#3a3f4a' : undefined }}
                        title={v.description || v.name}
                        onClick={() => {
                          onPick(v);
                          close();
                        }}
                      >
                        <VarIcon v={v} store={store} ctx={mctx} />
                        <span className="min-w-0 flex-1 truncate text-[12.5px]">{leafOf(v.name)}</span>
                        <span className="max-w-[90px] truncate text-[11px] text-[#8c8c8c]">{valueText(store, v, mctx)}</span>
                        {current === v.id && <Check size={12} className="text-[#0D99FF]" />}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          );
        });
      }}
    </Popover>
  );
}

/** "Apply variable mode": per collection, Auto (follow the parent) or a specific mode. */
export function ModeMenu({ ctx, anchor, close, targets }: { ctx: EditorCtx; anchor: { x: number; y: number }; close: () => void; targets: { kind: 'nodes'; ids: string[] } | { kind: 'page'; id: string } }) {
  const st = ctx.store;
  const store = st.doc.variables;
  const [open, setOpen] = useState<string | null>(null);
  const cols = (store?.collections ?? []).filter((c) => c.modes.length > 1);
  const current = (colId: string): string | undefined => {
    if (targets.kind === 'page') return st.doc.pages.find((p) => p.id === targets.id)?.modes?.[colId];
    const vals = targets.ids.map((i) => st.doc.nodes[i]?.modes?.[colId]);
    return new Set(vals).size === 1 ? vals[0] : '__mixed';
  };
  const inherited = (colId: string) => {
    const id = targets.kind === 'nodes' ? st.doc.nodes[targets.ids[0]]?.parent : null;
    const c = modeCtx(st.doc, id && st.doc.nodes[id] ? id : null, st.pageId)[colId];
    const col = cols.find((x) => x.id === colId)!;
    return col.modes.find((m) => m.id === c)?.name ?? col.modes[0].name;
  };
  const set = (colId: string, modeId: string | undefined) => {
    st.edit((d) => {
      if (targets.kind === 'page') {
        const p = d.page(targets.id)!;
        const m = { ...(p.modes ?? {}) };
        if (modeId) m[colId] = modeId;
        else delete m[colId];
        p.modes = Object.keys(m).length ? m : undefined;
      } else
        targets.ids.forEach((i) => {
          const n = d.get(i);
          if (!n) return;
          const m = { ...(n.modes ?? {}) };
          if (modeId) m[colId] = modeId;
          else delete m[colId];
          setProps(d, i, { modes: Object.keys(m).length ? m : undefined });
        });
    });
  };
  const left = Math.max(8, Math.min(anchor.x - 260, window.innerWidth - 480));
  return (
    <>
      <div className="fixed inset-0 z-[70]" onPointerDown={close} />
      <div className="fixed z-[71] w-[240px] rounded-xl bg-[#1E1E1E] py-1.5 text-white shadow-2xl ring-1 ring-black/50" style={{ left, top: Math.min(anchor.y, window.innerHeight - 300) }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="px-3 pb-1.5 pt-1 text-[11px] text-[#9a9a9a]">Apply variable mode</div>
        {!cols.length && <div className="px-3 py-2 text-[12px] text-[#8c8c8c]">No collection has more than one mode yet.</div>}
        {cols.map((col) => {
          const cur = current(col.id);
          return (
            <div key={col.id} className="relative" onMouseEnter={() => setOpen(col.id)}>
              <button className="flex h-8 w-full items-center gap-2 px-3 text-left text-[12.5px] hover:bg-[#0D99FF]" style={{ background: open === col.id ? '#0D99FF' : undefined }}>
                {col.name}
                <span className="ml-auto text-[11px] text-[#d0d0d0]">{cur === '__mixed' ? 'Mixed' : cur ? col.modes.find((m) => m.id === cur)?.name : 'Auto'}</span>
                <ChevronRight size={12} />
              </button>
              {open === col.id && (
                <div className="absolute left-full top-0 ml-1 w-[200px] rounded-xl bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/50">
                  <ModeRow active={!cur} onClick={() => (set(col.id, undefined), close())}>
                    Auto <span className="text-[#9a9a9a]">({inherited(col.id)})</span>
                  </ModeRow>
                  <div className="my-1 h-px bg-[#383838]" />
                  {col.modes.map((m, i) => (
                    <ModeRow key={m.id} active={cur === m.id} onClick={() => (set(col.id, m.id), close())}>
                      {m.name}
                      {i === 0 && <span className="text-[#9a9a9a]"> · default</span>}
                    </ModeRow>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

const ModeRow = ({ children, active, onClick }: { children: ReactNode; active: boolean; onClick: () => void }) => (
  <button className="flex h-8 w-full items-center gap-2 px-3 text-left text-[12.5px] hover:bg-[#0D99FF]" onClick={onClick}>
    <span className="w-3">{active ? <Check size={12} /> : null}</span>
    {children}
  </button>
);

/** Modes set on a layer, as short tags (for the Layers list and the Appearance section). */
export function modeTags(store: VarStore | undefined, n: { modes?: BNode['modes'] }): string[] {
  if (!store || !n.modes) return [];
  return Object.entries(n.modes)
    .map(([c, m]) => store.collections.find((x) => x.id === c)?.modes.find((x) => x.id === m)?.name)
    .filter((x): x is string => !!x);
}
