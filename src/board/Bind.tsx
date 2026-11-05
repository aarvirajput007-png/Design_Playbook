import { useMemo, useState, type ReactNode } from 'react';
import { Hexagon, Minus, Unlink, X } from 'lucide-react';
import { PMenu } from './ProtoControls';
import type { EditorCtx } from './actions';
import { setProps } from './doc';
import { VariablePicker, VarIcon, ModeMenu, modeTags } from './VarPicker';
import { IconBtn, NumField, Sub } from './ui';
import { SwatchPopover } from './ColorPicker';
import { fits, isColor, leafOf, modeCtx, resolveVar, type BindKey, type Variable } from './vars';
import type { BNode, Paint } from './types';

const anchorAt = (e: { clientX: number; clientY: number }) => ({ x: Math.min(e.clientX, window.innerWidth - 270), y: e.clientY });

/** Bind a property on every selected layer. */
export function bindVar(ctx: EditorCtx, ids: string[], key: BindKey | BindKey[], v: Variable | null) {
  const keys = Array.isArray(key) ? key : [key];
  ctx.store.edit((d) =>
    ids.forEach((id) => {
      const n = d.get(id);
      if (!n) return;
      const vars = { ...(n.vars ?? {}) };
      for (const k of keys) {
        if (v) vars[k] = v.id;
        else delete vars[k];
      }
      setProps(d, id, { vars: Object.keys(vars).length ? vars : undefined });
    }),
  );
}

/** A pill for a bound property: icon + variable name; click to swap, × to detach. */
export function VarPill({ ctx, v, nodeId, onSwap, onDetach, full }: { ctx: EditorCtx; v: Variable; nodeId?: string; onSwap: (e: React.MouseEvent) => void; onDetach: () => void; full?: boolean }) {
  const store = ctx.store.doc.variables!;
  const mctx = modeCtx(ctx.store.doc, nodeId ?? null, ctx.store.pageId);
  return (
    <span className="group/vp flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-[5px] border border-[#4a4a4a] bg-[#2c2c2c] px-1.5" title={`${v.name}${v.description ? ` — ${v.description}` : ''}`}>
      <VarIcon v={v} store={store} ctx={mctx} size={13} />
      <button className="min-w-0 flex-1 truncate text-left text-[11.5px] text-white" onClick={onSwap}>
        {full ? v.name : leafOf(v.name)}
      </button>
      <button className="grid size-5 shrink-0 place-items-center rounded text-[#9a9a9a] opacity-0 hover:text-white group-hover/vp:opacity-100" title="Detach variable" onClick={onDetach}>
        <Unlink size={11} />
      </button>
    </span>
  );
}

/**
 * A number field that can hold a variable, like Figma: hover shows the variable button, `=` opens
 * the picker, a bound field shows the variable as a pill, Backspace on it detaches.
 */
export function BindNum({ ctx, nodes, k, also = [], label, value, mixed, min, max, suffix, title, onChange, onCommit, disabled, extraRight }: { ctx: EditorCtx; nodes: BNode[]; k: BindKey; also?: BindKey[]; label?: ReactNode; value: number; mixed?: boolean; min?: number; max?: number; suffix?: string; title?: string; onChange: (v: number) => void; onCommit?: () => void; disabled?: boolean; extraRight?: ReactNode }) {
  const [picker, setPicker] = useState<{ x: number; y: number } | null>(null);
  const store = ctx.store.doc.variables;
  const bound = nodes[0]?.vars?.[k];
  const same = nodes.every((n) => n.vars?.[k] === bound);
  const v = bound && same ? store?.vars.find((x) => x.id === bound) : undefined;
  const ids = nodes.map((n) => n.id);
  const has = !!store?.vars.some((x) => fits(x, k));
  const open = (e: { clientX: number; clientY: number }) => setPicker(anchorAt(e));
  return (
    <div className="group/bn relative min-w-0">
      {v ? (
        <div className="flex h-7 items-center" tabIndex={0} onKeyDown={(e) => (e.key === 'Backspace' || e.key === 'Delete') && (e.stopPropagation(), bindVar(ctx, ids, [k, ...also], null))}>
          <VarPill ctx={ctx} v={v} nodeId={ids[0]} onSwap={open} onDetach={() => bindVar(ctx, ids, [k, ...also], null)} />
        </div>
      ) : (
        <NumField
          label={label}
          value={value}
          mixed={mixed || !same}
          min={min}
          max={max}
          suffix={suffix}
          title={has ? `${title ?? ''}${title ? ' — ' : ''}press = to apply a variable` : title}
          onChange={onChange}
          onCommit={onCommit}
          disabled={disabled}
          onEquals={has ? () => {
            const r = document.activeElement?.getBoundingClientRect();
            open({ clientX: r ? r.right : 400, clientY: r ? r.top : 200 });
          } : undefined}
          right={
            has || extraRight ? (
              <>
              {extraRight}
              {has && (
              <button type="button" className="grid size-5 shrink-0 place-items-center rounded text-[#9a9a9a] opacity-0 hover:bg-[#444] hover:text-white group-hover/bn:opacity-100" title="Apply variable (=)" onClick={(e) => (e.preventDefault(), open(e))}>
                <Hexagon size={11} />
              </button>
              )}
              </>
            ) : undefined
          }
        />
      )}
      {picker && <VariablePicker ctx={ctx} anchor={picker} close={() => setPicker(null)} nodeId={ids[0]} current={bound} fit={(x) => fits(x, k, nodes[0])} onPick={(x) => bindVar(ctx, ids, [k, ...also], x)} title="Apply variable" />}
    </div>
  );
}

/* ---------- colour on a paint ---------- */

export function paintVarPicker(ctx: EditorCtx, ids: string[], kind: 'fills' | 'strokes', index: number | undefined, v: Variable) {
  const st = ctx.store;
  const store = st.doc.variables!;
  st.edit((d) =>
    ids.forEach((id) => {
      const n = d.get(id)!;
      const val = resolveVar(store, v.id, modeCtx(d.doc, id));
      const c = isColor(val) ? val : { c: '#000000', a: 1 };
      const ps = n[kind];
      const at = index ?? ps.length - 1;
      const next: Paint[] = ps.length
        ? ps.map((p, i) => (i === at ? { ...p, type: 'SOLID' as const, color: c.c, opacity: c.a, var: v.id } : p))
        : [{ id: `p-${Math.random().toString(36).slice(2, 9)}`, type: 'SOLID', color: c.c, opacity: c.a, visible: true, var: v.id }];
      setProps(d, id, { [kind]: next } as Partial<BNode>);
    }),
  );
}

/* ---------- selection colours ---------- */

interface ColorRef {
  key: string;
  varId?: string;
  color: string;
  opacity: number;
  refs: { id: string; kind: 'fills' | 'strokes'; index: number }[];
}

/** Every colour in the selection (and inside it), grouped by variable or hex — change one, change them all. */
export function SelectionColors({ ctx, ids }: { ctx: EditorCtx; ids: string[] }) {
  const st = ctx.store;
  const doc = st.doc;
  const store = doc.variables;
  const [picker, setPicker] = useState<{ x: number; y: number; entry: ColorRef } | null>(null);
  const entries = useMemo(() => {
    const map = new Map<string, ColorRef>();
    const walk = (id: string) => {
      const n = doc.nodes[id];
      if (!n || !n.visible) return;
      for (const kind of ['fills', 'strokes'] as const)
        n[kind].forEach((p, index) => {
          if (!p.visible || p.type !== 'SOLID') return;
          const key = p.var ? `v:${p.var}` : `c:${p.color}:${p.opacity}`;
          const e = map.get(key) ?? { key, varId: p.var, color: p.color, opacity: p.opacity, refs: [] };
          e.refs.push({ id, kind, index });
          map.set(key, e);
        });
      n.children.forEach(walk);
    };
    ids.forEach(walk);
    return [...map.values()].sort((a, b) => Number(!!b.varId) - Number(!!a.varId));
  }, [doc, ids]);
  const containers = ids.some((i) => doc.nodes[i]?.children.length);
  if (!(entries.length > 1 || (containers && entries.length))) return null;
  const apply = (e: ColorRef, patch: Partial<Paint>) =>
    st.edit((d) =>
      e.refs.forEach((r) => {
        const n = d.get(r.id)!;
        setProps(d, r.id, { [r.kind]: n[r.kind].map((p, i) => (i === r.index ? { ...p, ...patch } : p)) } as Partial<BNode>);
      }),
    );
  return (
    <div className="border-b px-4 pb-3 pt-3" style={{ borderColor: '#444' }}>
      <div className="flex h-6 items-center text-[11px] font-semibold text-white">Selection colors</div>
      <div className="mt-2 flex flex-col gap-1.5">
        {entries.slice(0, 16).map((e) => {
          const v = e.varId ? store?.vars.find((x) => x.id === e.varId) : undefined;
          return (
            <div key={e.key} className="flex items-center gap-1">
              {v ? (
                <VarPill ctx={ctx} v={v} full onSwap={(ev) => setPicker({ ...anchorAt(ev), entry: e })} onDetach={() => apply(e, { var: undefined })} />
              ) : (
                <span className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-[5px] bg-[#383838] px-1.5">
                  <SwatchPopover color={e.color} opacity={e.opacity} onPick={(c) => apply(e, { color: c })} />
                  <span className="text-[11px] uppercase text-white">{e.color.replace('#', '')}</span>
                  {e.opacity < 1 && <span className="text-[11px] text-[#9a9a9a]">{Math.round(e.opacity * 100)}%</span>}
                  {store?.vars.length ? (
                    <button className="ml-auto grid size-5 place-items-center rounded text-[#9a9a9a] hover:text-white" title="Apply a variable to every use of this colour" onClick={(ev) => setPicker({ ...anchorAt(ev), entry: e })}>
                      <Hexagon size={11} />
                    </button>
                  ) : null}
                </span>
              )}
              <span className="w-7 text-right text-[10.5px] text-[#8c8c8c]">×{e.refs.length}</span>
            </div>
          );
        })}
      </div>
      {picker && (
        <VariablePicker
          ctx={ctx}
          anchor={picker}
          close={() => setPicker(null)}
          nodeId={picker.entry.refs[0].id}
          current={picker.entry.varId}
          fit={(x) => x.type === 'COLOR' && (x.scopes.includes('ALL') || x.scopes.length > 0)}
          onPick={(v) =>
            st.edit((d) =>
              picker.entry.refs.forEach((r) => {
                const n = d.get(r.id)!;
                const val = resolveVar(d.doc.variables!, v.id, modeCtx(d.doc, r.id));
                setProps(d, r.id, { [r.kind]: n[r.kind].map((p, i) => (i === r.index ? { ...p, var: v.id, ...(isColor(val) ? { color: val.c, opacity: val.a } : {}) } : p)) } as Partial<BNode>);
              }),
            )
          }
        />
      )}
    </div>
  );
}

/* ---------- variable modes on a layer / page ---------- */

export function ModeTags({ ctx, target, slot }: { ctx: EditorCtx; target: { kind: 'nodes'; ids: string[] } | { kind: 'page'; id: string }; /** Figma's page: 'button' is the icon-only Apply variable mode in the header, 'rows' the explicit modes (collection, mode menu, remove) */ slot?: 'button' | 'rows' }) {
  const st = ctx.store;
  const store = st.doc.variables;
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const holder = target.kind === 'page' ? st.doc.pages.find((p) => p.id === target.id) : st.doc.nodes[target.ids[0]];
  const modes = holder?.modes ?? {};
  const multi = (store?.collections ?? []).some((c) => c.modes.length > 1);
  if (!multi) return null;
  const setMode = (colId: string, modeId: string) =>
    st.edit((d) => {
      if (target.kind === 'page') {
        const p = d.page(target.id)!;
        p.modes = { ...(p.modes ?? {}), [colId]: modeId };
      } else target.ids.forEach((i) => setProps(d, i, { modes: { ...(d.get(i)?.modes ?? {}), [colId]: modeId } }));
    });
  const clear = (colId: string) =>
    st.edit((d) => {
      if (target.kind === 'page') {
        const p = d.page(target.id)!;
        const m = { ...(p.modes ?? {}) };
        delete m[colId];
        p.modes = Object.keys(m).length ? m : undefined;
      } else
        target.ids.forEach((i) => {
          const m = { ...(d.get(i)?.modes ?? {}) };
          delete m[colId];
          setProps(d, i, { modes: Object.keys(m).length ? m : undefined });
        });
    });
  if (slot === 'button')
    return (
      <>
        <button type="button" data-mode-apply className="grid size-6 place-items-center rounded-[5px] text-[#e6e6e6] hover:bg-[#3a3a3a]" title="Apply variable mode" aria-label="Apply variable mode" onClick={(e) => setMenu(anchorAt(e))}>
          <ModeGlyph />
        </button>
        {menu && <ModeMenu ctx={ctx} anchor={menu} close={() => setMenu(null)} targets={target} />}
      </>
    );
  if (slot === 'rows')
    return (
      <>
        {Object.entries(modes).map(([c, m]) => {
          const col = store!.collections.find((x) => x.id === c);
          if (!col || !col.modes.some((x) => x.id === m)) return null;
          return (
            <div key={c} data-mode-row={col.name} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
              <span className="truncate text-[11px] text-[#9a9a9a]" title={col.name}>
                {col.name}
              </span>
              <PMenu name={`mode-${col.name}`} value={m} width={160} groups={[{ items: col.modes.map((x) => ({ value: x.id, label: x.name })) }]} onPick={(v) => setMode(c, v)} />
              <IconBtn title="Remove variable mode" onClick={() => clear(c)}>
                <Minus size={14} />
              </IconBtn>
            </div>
          );
        })}
      </>
    );
  return (
    <>
      <Sub
        right={
          <button className="flex h-6 items-center gap-1 rounded px-1.5 text-[10.5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="Apply variable mode" onClick={(e) => setMenu(anchorAt(e))}>
            <Hexagon size={11} /> Apply variable mode
          </button>
        }
      >
        Variable modes
      </Sub>
      <div className="flex flex-wrap gap-1">
        {Object.entries(modes).map(([c, m]) => {
          const col = store!.collections.find((x) => x.id === c);
          const mode = col?.modes.find((x) => x.id === m);
          if (!col || !mode) return null;
          return (
            <span key={c} className="flex h-6 items-center gap-1 rounded-[5px] bg-[#2F3B4E] pl-2 pr-1 text-[11px] text-[#cfe6ff]">
              {col.name}: {mode.name}
              <button className="grid size-4 place-items-center rounded hover:bg-[#3d4d66]" title="Back to Auto" onClick={() => clear(c)}>
                <X size={10} />
              </button>
            </span>
          );
        })}
        {!Object.keys(modes).length && <span className="text-[11px] text-[#8c8c8c]">Auto — follows {target.kind === 'page' ? 'each collection’s default' : 'the frame around it'}</span>}
      </div>
      {menu && <ModeMenu ctx={ctx} anchor={menu} close={() => setMenu(null)} targets={target} />}
    </>
  );
}

export { modeTags };

/** Figma's Apply variable mode glyph: two overlapping rounded squares (light / dark). */
function ModeGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
      <rect x="2" y="2" width="8" height="8" rx="2" />
      <path d="M6 13.5h5.5a2 2 0 0 0 2-2V6" />
      <path d="M10 6h1.5" />
    </svg>
  );
}

/** Boolean variables drive visibility (Figma: right-click the eye → apply variable). */
export function VisibilityVar({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const store = ctx.store.doc.variables;
  const [picker, setPicker] = useState<{ x: number; y: number } | null>(null);
  if (!store?.vars.some((v) => v.type === 'BOOLEAN')) return null;
  const ids = nodes.map((n) => n.id);
  const bound = nodes[0].vars?.visible;
  const v = bound && nodes.every((n) => n.vars?.visible === bound) ? store.vars.find((x) => x.id === bound) : undefined;
  return (
    <div className="flex items-center gap-2">
      <span className="w-[62px] shrink-0 text-[11px] text-[#9a9a9a]">Visible when</span>
      {v ? (
        <VarPill ctx={ctx} v={v} full nodeId={ids[0]} onSwap={(e) => setPicker(anchorAt(e))} onDetach={() => bindVar(ctx, ids, 'visible', null)} />
      ) : (
        <button className="flex h-7 flex-1 items-center gap-1.5 rounded-[5px] border border-dashed border-[#4a4a4a] px-2 text-left text-[11px] text-[#9a9a9a] hover:border-[#0D99FF] hover:text-white" onClick={(e) => setPicker(anchorAt(e))}>
          <Hexagon size={11} /> Apply boolean variable
        </button>
      )}
      {picker && <VariablePicker ctx={ctx} anchor={picker} close={() => setPicker(null)} nodeId={ids[0]} current={bound} title="Visibility" fit={(x) => x.type === 'BOOLEAN'} onPick={(x) => bindVar(ctx, ids, 'visible', x)} />}
    </div>
  );
}

/** A string (or number) variable for text content / font family, shown as a pill or a small apply button. */
export function StringVar({ ctx, nodes, k, label, empty }: { ctx: EditorCtx; nodes: BNode[]; k: 'text' | 'fontFamily'; label: string; empty: string }) {
  const store = ctx.store.doc.variables;
  const [picker, setPicker] = useState<{ x: number; y: number } | null>(null);
  if (!store?.vars.some((v) => fits(v, k))) return null;
  const ids = nodes.map((n) => n.id);
  const bound = nodes[0].vars?.[k];
  const v = bound && nodes.every((n) => n.vars?.[k] === bound) ? store.vars.find((x) => x.id === bound) : undefined;
  return (
    <div className="flex items-center gap-2">
      <span className="w-[62px] shrink-0 text-[11px] text-[#9a9a9a]">{label}</span>
      {v ? (
        <VarPill ctx={ctx} v={v} full nodeId={ids[0]} onSwap={(e) => setPicker(anchorAt(e))} onDetach={() => bindVar(ctx, ids, k, null)} />
      ) : (
        <button className="flex h-7 flex-1 items-center gap-1.5 rounded-[5px] border border-dashed border-[#4a4a4a] px-2 text-left text-[11px] text-[#9a9a9a] hover:border-[#0D99FF] hover:text-white" onClick={(e) => setPicker(anchorAt(e))}>
          <Hexagon size={11} /> {empty}
        </button>
      )}
      {picker && <VariablePicker ctx={ctx} anchor={picker} close={() => setPicker(null)} nodeId={ids[0]} current={bound} title={label} fit={(x) => fits(x, k, nodes[0])} onPick={(x) => bindVar(ctx, ids, k, x)} />}
    </div>
  );
}
