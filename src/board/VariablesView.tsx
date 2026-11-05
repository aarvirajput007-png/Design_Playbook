import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SwatchPopover } from './ColorPicker';
import { Clock, Spline } from 'lucide-react';
import { EASINGS } from './proto';
import { ChevronDown, ChevronRight, Hash, Link2, Maximize2, Minimize2, MoreHorizontal, PanelLeft, Pencil, Plus, Search, ToggleRight, Type, Unlink, X } from 'lucide-react';
import type { EditorCtx } from './actions';
import { uid } from './doc';
import { KitChooser } from './SystemPanel';
import { VariablePicker, VarIcon } from './VarPicker';
import { SCOPES, codeName, exportMode, groupOf, importMode, isAlias, isColor, leafOf, type ColorValue, type VarStore, type VarType, type VarValue, type Variable } from './vars';
import { download } from './exporter';

const TYPE_LABEL: Record<VarType, string> = { COLOR: 'Color', FLOAT: 'Number', STRING: 'String', BOOLEAN: 'Boolean', TIMING: 'Timing', EASING: 'Easing' };
const TYPE_ICON = { COLOR: null, FLOAT: Hash, STRING: Type, BOOLEAN: ToggleRight, TIMING: Clock, EASING: Spline } as const;
// Figma's defaults for a new variable: white, 0, "String value", false, 0ms, Ease in
const DEFAULT_VALUE: Record<VarType, VarValue> = { COLOR: { c: '#FFFFFF', a: 1 }, FLOAT: 0, STRING: 'String value', BOOLEAN: false, TIMING: 0, EASING: 'EASE_IN' };

type Menu = { x: number; y: number; items: ({ label: string; run: () => void; danger?: boolean } | '-')[] };

/** Figma's Variables view: collections, groups, a table of variables with a column per mode. */
export function VariablesView({ ctx, close, startWithKits }: { ctx: EditorCtx; close: () => void; startWithKits?: boolean }) {
  const st = ctx.store;
  const store: VarStore = st.doc.variables ?? { collections: [], vars: [] };
  const [colId, setColId] = useState(store.collections.find((c) => c.name === 'Color')?.id ?? store.collections[0]?.id ?? '');
  const col = store.collections.find((c) => c.id === colId) ?? store.collections[0];
  const [group, setGroup] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState<VarType | 'ALL'>('ALL');
  const [sel, setSel] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [sidebar, setSidebar] = useState(true);
  const [mini, setMini] = useState(false);
  const [kits, setKits] = useState(!!startWithKits || !store.vars.length);
  const [aliasFor, setAliasFor] = useState<{ v: Variable; mode: string; x: number; y: number } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null); // variable id, `mode:<id>`, `group:<path>`, `col`
  const importRef = useRef<HTMLInputElement>(null);
  const importMode_ = useRef<string | null>(null);
  const lastClicked = useRef<string | null>(null);

  useEffect(() => {
    if (!col && store.collections[0]) setColId(store.collections[0].id);
  }, [col, store.collections]);

  const editVars = (fn: (s: VarStore) => void) =>
    st.edit((d) => {
      const s: VarStore = JSON.parse(JSON.stringify(d.doc.variables ?? { collections: [], vars: [] }));
      fn(s);
      d.doc.variables = s;
    });

  const vars = useMemo(() => {
    if (!col) return [];
    const s = q.toLowerCase();
    return store.vars.filter(
      (v) =>
        v.collection === col.id &&
        (typeFilter === 'ALL' || v.type === typeFilter) &&
        (!group || v.name === group || v.name.startsWith(`${group}/`)) &&
        (!s || v.name.toLowerCase().includes(s) || Object.values(v.values).some((x) => JSON.stringify(x).toLowerCase().includes(s))),
    );
  }, [store, col, q, typeFilter, group]);

  // group tree from slash names
  const tree = useMemo(() => {
    const paths = new Map<string, number>();
    for (const v of store.vars.filter((x) => x.collection === col?.id)) {
      const parts = v.name.split('/').slice(0, -1);
      for (let i = 1; i <= parts.length; i++) {
        const p = parts.slice(0, i).join('/');
        paths.set(p, (paths.get(p) ?? 0) + 1);
      }
    }
    return [...paths.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [store, col]);

  // keys inside the view
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        if (menu) setMenu(null);
        else if (editing) setEditing(null);
        else close();
      }
      if (e.key === 'Enter' && e.shiftKey && sel.length) {
        e.preventDefault();
        duplicate(sel);
      }
      if ((e.key === 'Backspace' || e.key === 'Delete') && sel.length) {
        e.preventDefault();
        remove(sel);
      }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  });

  /* ---------- operations ---------- */

  const createVar = (type: VarType) => {
    if (!col) return;
    const base = group ? `${group}/` : '';
    let name = `${base}${TYPE_LABEL[type].toLowerCase()}`;
    let k = 2;
    while (store.vars.some((v) => v.collection === col.id && v.name === name)) name = `${base}${TYPE_LABEL[type].toLowerCase()}-${k++}`;
    const id = `v-${uid()}`;
    editVars((s) => s.vars.push({ id, collection: col.id, name, type, values: Object.fromEntries(col.modes.map((m) => [m.id, DEFAULT_VALUE[type]])), scopes: type === 'BOOLEAN' || type === 'TIMING' || type === 'EASING' ? [] : ['ALL'] }));
    setSel([id]);
    setRenaming(id);
  };
  const duplicate = (ids: string[]) =>
    editVars((s) => {
      for (const id of ids) {
        const v = s.vars.find((x) => x.id === id);
        if (!v) continue;
        let name = `${v.name} copy`;
        let k = 2;
        while (s.vars.some((x) => x.collection === v.collection && x.name === name)) name = `${v.name} copy ${k++}`;
        s.vars.splice(s.vars.indexOf(v) + 1, 0, { ...JSON.parse(JSON.stringify(v)), id: `v-${uid()}`, name });
      }
    });
  const remove = (ids: string[]) => {
    const usedBy = (id: string) => Object.values(st.doc.nodes).filter((n) => Object.values(n.vars ?? {}).includes(id) || n.fills.some((p) => p.var === id) || n.strokes.some((p) => p.var === id)).length;
    const total = ids.reduce((s, id) => s + usedBy(id), 0);
    if (total && !confirm(`${total} layer${total === 1 ? ' uses' : 's use'} ${ids.length === 1 ? 'this variable' : 'these variables'}. They keep their current values but lose the link. Delete?`)) return;
    editVars((s) => {
      // aliases pointing here fall back to the value they resolve to now
      for (const v of s.vars) for (const [m, val] of Object.entries(v.values)) if (isAlias(val) && ids.includes(val.alias)) v.values[m] = DEFAULT_VALUE[v.type];
      s.vars = s.vars.filter((v) => !ids.includes(v.id));
    });
    setSel([]);
  };
  const setValue = (id: string, mode: string, value: VarValue) => editVars((s) => (s.vars.find((v) => v.id === id)!.values[mode] = value));
  const rename = (id: string, name: string) => {
    const clean = name.split('/').map((p) => p.trim()).filter(Boolean).join('/');
    if (!clean) return;
    editVars((s) => (s.vars.find((v) => v.id === id)!.name = clean));
  };
  const renameGroup = (from: string, to: string) =>
    editVars((s) => s.vars.forEach((v) => v.collection === col?.id && (v.name === from || v.name.startsWith(`${from}/`)) && (v.name = to + v.name.slice(from.length))));

  const addCollection = () => {
    const id = `c-${uid()}`;
    editVars((s) => s.collections.push({ id, name: `Collection ${s.collections.length + 1}`, modes: [{ id: `m-${uid()}`, name: 'Mode 1' }] }));
    setColId(id);
    setRenaming('col');
    setKits(false);
  };
  const addMode = () => {
    if (!col) return;
    const id = `m-${uid()}`;
    editVars((s) => {
      const c = s.collections.find((x) => x.id === col.id)!;
      // a new mode starts as a copy of the first column, like Figma
      c.modes.push({ id, name: `Mode ${c.modes.length + 1}` });
      for (const v of s.vars) if (v.collection === c.id) v.values[id] = JSON.parse(JSON.stringify(v.values[c.modes[0].id] ?? DEFAULT_VALUE[v.type]));
    });
    setRenaming(`mode:${id}`);
  };

  const modeMenu = (e: React.MouseEvent, modeId: string) => {
    e.preventDefault();
    if (!col) return;
    const i = col.modes.findIndex((m) => m.id === modeId);
    const move = (to: number) =>
      editVars((s) => {
        const c = s.collections.find((x) => x.id === col.id)!;
        const [m] = c.modes.splice(i, 1);
        c.modes.splice(to, 0, m);
      });
    setMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: 'Rename mode', run: () => setRenaming(`mode:${modeId}`) },
        {
          label: 'Duplicate mode',
          run: () =>
            editVars((s) => {
              const c = s.collections.find((x) => x.id === col.id)!;
              const id = `m-${uid()}`;
              c.modes.splice(i + 1, 0, { id, name: `${c.modes[i].name} copy` });
              for (const v of s.vars) if (v.collection === c.id) v.values[id] = JSON.parse(JSON.stringify(v.values[modeId] ?? DEFAULT_VALUE[v.type]));
            }),
        },
        ...(i > 0 ? [{ label: 'Set as default', run: () => move(0) }] : []),
        ...(i > 0 ? [{ label: 'Move column left', run: () => move(i - 1) }] : []),
        ...(i < col.modes.length - 1 ? [{ label: 'Move column right', run: () => move(i + 1) }] : []),
        '-',
        { label: 'Export mode (JSON)', run: () => download(new Blob([exportMode(store, col.id, modeId)], { type: 'application/json' }), `${col.name}.${col.modes[i].name}.tokens.json`) },
        {
          label: 'Import mode…',
          run: () => {
            importMode_.current = modeId;
            importRef.current?.click();
          },
        },
        ...(col.modes.length > 1
          ? [
              '-' as const,
              {
                label: 'Delete mode',
                danger: true,
                run: () =>
                  editVars((s) => {
                    const c = s.collections.find((x) => x.id === col.id)!;
                    c.modes = c.modes.filter((m) => m.id !== modeId);
                    for (const v of s.vars) if (v.collection === c.id) delete v.values[modeId];
                  }),
              },
            ]
          : []),
      ],
    });
  };

  const rowMenu = (e: React.MouseEvent, v: Variable) => {
    e.preventDefault();
    const ids = sel.includes(v.id) ? sel : [v.id];
    if (!sel.includes(v.id)) setSel([v.id]);
    setMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: ids.length > 1 ? `Edit ${ids.length} variables` : 'Edit variable', run: () => setEditing(ids.length > 1 ? `bulk:${ids.join(',')}` : v.id) },
        { label: 'Rename', run: () => setRenaming(v.id) },
        { label: 'Duplicate  ⇧↵', run: () => duplicate(ids) },
        {
          label: 'New group with selection',
          run: () => {
            const g = prompt('Group name', groupOf(v.name) ? `${groupOf(v.name)}/group` : 'group');
            if (g) editVars((s) => ids.forEach((id) => { const x = s.vars.find((y) => y.id === id)!; x.name = `${g}/${leafOf(x.name)}`; }));
          },
        },
        '-',
        { label: ids.length > 1 ? `Delete ${ids.length} variables` : 'Delete variable', danger: true, run: () => remove(ids) },
      ],
    });
  };

  const colMenu = (e: React.MouseEvent) => {
    const i = store.collections.findIndex((c) => c.id === col?.id);
    setMenu({
      x: e.clientX,
      y: e.clientY + 8,
      items: [
        ...store.collections.map((c) => ({ label: `${c.id === col?.id ? '✓ ' : '   '}${c.name}`, run: () => (setColId(c.id), setGroup(null), setKits(false)) })),
        '-',
        { label: 'Create collection', run: addCollection },
        ...(col
          ? [
              { label: 'Rename collection', run: () => setRenaming('col') },
              ...(i > 0 ? [{ label: 'Move collection up', run: () => editVars((s) => s.collections.splice(i - 1, 0, ...s.collections.splice(i, 1))) }] : []),
              ...(i < store.collections.length - 1 ? [{ label: 'Move collection down', run: () => editVars((s) => s.collections.splice(i + 1, 0, ...s.collections.splice(i, 1))) }] : []),
              { label: 'Sort collections A to Z', run: () => editVars((s) => s.collections.sort((a, b) => a.name.localeCompare(b.name))) },
              {
                label: 'Export all modes (JSON)',
                run: () => col.modes.forEach((m) => download(new Blob([exportMode(store, col.id, m.id)], { type: 'application/json' }), `${col.name}.${m.name}.tokens.json`)),
              },
            ]
          : []),
        '-',
        { label: 'Start from a kit…', run: () => setKits(true) },
        ...(col
          ? [
              '-' as const,
              {
                label: 'Delete collection',
                danger: true,
                run: () => {
                  if (!confirm(`Delete “${col.name}” and its ${store.vars.filter((v) => v.collection === col.id).length} variables? Layers using them keep their values but lose the link.`)) return;
                  editVars((s) => {
                    s.collections = s.collections.filter((c) => c.id !== col.id);
                    s.vars = s.vars.filter((v) => v.collection !== col.id);
                  });
                  setColId('');
                },
              },
            ]
          : []),
      ],
    });
  };

  const clickRow = (e: React.MouseEvent, v: Variable) => {
    if (e.shiftKey && lastClicked.current) {
      const a = vars.findIndex((x) => x.id === lastClicked.current);
      const b = vars.findIndex((x) => x.id === v.id);
      setSel(vars.slice(Math.min(a, b), Math.max(a, b) + 1).map((x) => x.id));
      return;
    }
    if (e.metaKey || e.ctrlKey) setSel((s) => (s.includes(v.id) ? s.filter((x) => x !== v.id) : [...s, v.id]));
    else setSel([v.id]);
    lastClicked.current = v.id;
  };

  /* ---------- render ---------- */

  const shell = mini ? 'fixed bottom-4 right-4 z-[85] h-[520px] w-[860px] rounded-xl' : 'fixed inset-0 z-[85]';
  const groupsInView = [...new Set(vars.map((v) => groupOf(v.name)))];
  const W = { name: 260, mode: 210 };

  return (
    <div data-vars-shell {...(mini ? {} : { 'data-board-modal': '' })} className={`${shell} flex flex-col overflow-hidden bg-[#1E1E1E] text-white shadow-2xl ring-1 ring-black/50`} onPointerDown={(e) => e.stopPropagation()}>
      {/* header */}
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-[#2f2f2f] px-3">
        <button className="grid size-8 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#2c2c2c]" title="Toggle sidebar" onClick={() => setSidebar((x) => !x)}>
          <PanelLeft size={15} />
        </button>
        {renaming === 'col' && col ? (
          <InlineInput
            value={col.name}
            done={(v) => {
              setRenaming(null);
              if (v) editVars((s) => (s.collections.find((c) => c.id === col.id)!.name = v));
            }}
          />
        ) : (
          <button className="flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-semibold hover:bg-[#2c2c2c]" onClick={colMenu} onDoubleClick={() => setRenaming('col')}>
            {kits ? 'Variables' : (col?.name ?? 'Variables')} <ChevronDown size={13} />
          </button>
        )}
        {!kits && col && (
          <>
            <label className="ml-3 flex h-8 w-[240px] items-center gap-2 rounded-md bg-[#2c2c2c] px-2">
              <Search size={13} className="text-[#8c8c8c]" />
              <input className="w-full bg-transparent text-[12px] outline-none placeholder:text-[#8c8c8c]" placeholder="Search names, values, groups" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <select className="h-8 rounded-md bg-[#2c2c2c] px-2 text-[12px] outline-none" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as VarType | 'ALL')}>
              <option value="ALL">All types</option>
              {(Object.keys(TYPE_LABEL) as VarType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button className="grid size-8 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#2c2c2c]" title={mini ? 'Expand' : 'Minimize'} onClick={() => setMini((m) => !m)}>
            {mini ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
          </button>
          <button className="grid size-8 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#2c2c2c]" title="Close (Esc)" onClick={close}>
            <X size={16} />
          </button>
        </div>
      </div>

      {kits ? (
        <KitChooser ctx={ctx} onDone={() => (setKits(false), setColId('c-color'))} onCancel={store.vars.length ? () => setKits(false) : undefined} />
      ) : !col ? (
        <div className="grid flex-1 place-items-center">
          <div className="text-center text-[13px] text-[#9a9a9a]">
            No collections yet.
            <div className="mt-3 flex justify-center gap-2">
              <button className="h-8 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium text-white" onClick={() => setKits(true)}>
                Start from a kit
              </button>
              <button className="h-8 rounded-md bg-[#2c2c2c] px-3 text-[12px] text-white" onClick={addCollection}>
                Create collection
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1">
          {/* sidebar: collections + groups */}
          {sidebar && (
            <aside className="w-[220px] shrink-0 overflow-y-auto border-r border-[#2f2f2f] py-2 text-[12.5px]">
              <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8c8c8c]">Collections</div>
              {store.collections.map((c) => (
                <button key={c.id} className="flex h-8 w-full items-center gap-2 px-3 text-left hover:bg-[#2c2c2c]" style={{ background: c.id === col.id ? '#2c2c2c' : undefined, fontWeight: c.id === col.id ? 600 : 400 }} onClick={() => (setColId(c.id), setGroup(null), setSel([]))}>
                  <span className="truncate">{c.name}</span>
                  <span className="ml-auto text-[11px] text-[#8c8c8c]">{c.modes.length > 1 ? `${c.modes.length} modes` : store.vars.filter((v) => v.collection === c.id).length}</span>
                </button>
              ))}
              <button className="flex h-8 w-full items-center gap-2 px-3 text-left text-[#9a9a9a] hover:bg-[#2c2c2c] hover:text-white" onClick={addCollection}>
                <Plus size={13} /> Create collection
              </button>
              <div className="mt-3 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8c8c8c]">Groups</div>
              <button className="flex h-8 w-full items-center px-3 text-left hover:bg-[#2c2c2c]" style={{ background: !group ? '#2c2c2c' : undefined }} onClick={() => setGroup(null)}>
                All variables <span className="ml-auto text-[11px] text-[#8c8c8c]">{store.vars.filter((v) => v.collection === col.id).length}</span>
              </button>
              {tree.map(([path, count]) => {
                const depth = path.split('/').length - 1;
                return renaming === `group:${path}` ? (
                  <div key={path} className="px-3 py-1" style={{ paddingLeft: 12 + depth * 14 }}>
                    <InlineInput
                      value={path}
                      done={(v) => {
                        setRenaming(null);
                        if (v && v !== path) renameGroup(path, v);
                      }}
                    />
                  </div>
                ) : (
                  <button
                    key={path}
                    className="flex h-8 w-full items-center px-3 text-left hover:bg-[#2c2c2c]"
                    style={{ paddingLeft: 12 + depth * 14, background: group === path ? '#2c2c2c' : undefined }}
                    onClick={() => setGroup(path)}
                    onDoubleClick={() => setRenaming(`group:${path}`)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      const inGroup = store.vars.filter((v) => v.collection === col.id && v.name.startsWith(`${path}/`));
                      setMenu({
                        x: e.clientX,
                        y: e.clientY,
                        items: [
                          { label: 'Rename group', run: () => setRenaming(`group:${path}`) },
                          { label: 'Ungroup', run: () => editVars((s) => s.vars.forEach((v) => v.collection === col.id && v.name.startsWith(`${path}/`) && (v.name = (groupOf(path) ? `${groupOf(path)}/` : '') + v.name.slice(path.length + 1)))) },
                          { label: 'Duplicate group', run: () => editVars((s) => inGroup.forEach((v) => s.vars.push({ ...JSON.parse(JSON.stringify(v)), id: `v-${uid()}`, name: `${path} copy${v.name.slice(path.length)}` }))) },
                          '-',
                          { label: `Delete group (${inGroup.length})`, danger: true, run: () => remove(inGroup.map((v) => v.id)) },
                        ],
                      });
                    }}
                  >
                    <span className="truncate">{leafOf(path)}</span>
                    <span className="ml-auto text-[11px] text-[#8c8c8c]">{count}</span>
                  </button>
                );
              })}
            </aside>
          )}

          {/* table */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="border-separate border-spacing-0 text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-[#1E1E1E]">
                  <tr>
                    <th className="h-10 border-b border-[#2f2f2f] px-3 text-left font-medium text-[#b3b3b3]" style={{ width: W.name, minWidth: W.name }}>
                      Name
                    </th>
                    {col.modes.map((m, i) => (
                      <th key={m.id} className="h-10 border-b border-l border-[#2f2f2f] px-3 text-left font-medium text-[#b3b3b3]" style={{ width: W.mode, minWidth: W.mode }} onContextMenu={(e) => modeMenu(e, m.id)} onDoubleClick={() => setRenaming(`mode:${m.id}`)}>
                        {renaming === `mode:${m.id}` ? (
                          <InlineInput
                            value={m.name}
                            done={(v) => {
                              setRenaming(null);
                              if (v) editVars((s) => (s.collections.find((c) => c.id === col.id)!.modes.find((x) => x.id === m.id)!.name = v));
                            }}
                          />
                        ) : (
                          <span className="flex items-center gap-1.5">
                            {m.name}
                            {i === 0 && col.modes.length > 1 && <span className="rounded bg-[#2c2c2c] px-1 text-[9.5px] uppercase tracking-wider text-[#8c8c8c]">default</span>}
                            <button className="ml-auto grid size-6 place-items-center rounded opacity-60 hover:bg-[#2c2c2c] hover:opacity-100" onClick={(e) => modeMenu(e, m.id)} title="Mode options">
                              <MoreHorizontal size={13} />
                            </button>
                          </span>
                        )}
                      </th>
                    ))}
                    <th className="h-10 border-b border-l border-[#2f2f2f] px-2 text-left">
                      <button className="grid size-7 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#2c2c2c] hover:text-white" title="New variable mode" onClick={addMode}>
                        <Plus size={14} />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {groupsInView.map((g) => (
                    <GroupRows key={g} title={g && g !== group ? g.slice(group ? group.length + 1 : 0) : ''} cols={col.modes.length + 2}>
                      {vars
                        .filter((v) => groupOf(v.name) === g)
                        .map((v) => (
                          <tr key={v.id} data-var-row={v.id} className="group" style={{ background: sel.includes(v.id) ? 'rgba(13,153,255,0.16)' : undefined }} onContextMenu={(e) => rowMenu(e, v)}>
                            <td className="h-10 border-b border-[#262626] px-3" onClick={(e) => clickRow(e, v)} onDoubleClick={() => setRenaming(v.id)}>
                              <span className="flex items-center gap-2">
                                {v.type === 'COLOR' ? <VarIcon v={v} store={store} ctx={{ [col.id]: col.modes[0].id }} /> : (() => { const I = TYPE_ICON[v.type]!; return <I size={13} className="text-[#9a9a9a]" />; })()}
                                {renaming === v.id ? (
                                  <InlineInput
                                    value={v.name}
                                    done={(x) => {
                                      setRenaming(null);
                                      if (x) rename(v.id, x);
                                    }}
                                  />
                                ) : (
                                  <span className="truncate" title={v.description || v.name}>
                                    {leafOf(v.name)}
                                  </span>
                                )}
                                {v.hidden && <span className="text-[10px] text-[#777]">hidden</span>}
                                <button className="ml-auto grid size-6 place-items-center rounded text-[#9a9a9a] opacity-0 hover:bg-[#2c2c2c] hover:text-white group-hover:opacity-100" title="Edit variable" onClick={(e) => (e.stopPropagation(), setEditing(v.id))}>
                                  <Pencil size={12} />
                                </button>
                              </span>
                            </td>
                            {col.modes.map((m) => (
                              <td key={m.id} className="h-10 border-b border-l border-[#262626] px-2" onContextMenu={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const raw = v.values[m.id];
                                setMenu({
                                  x: e.clientX,
                                  y: e.clientY,
                                  items: isAlias(raw)
                                    ? [{ label: 'Detach alias', run: () => setValue(v.id, m.id, detachedValue(store, v, m.id)) }, { label: 'Change alias…', run: () => setAliasFor({ v, mode: m.id, x: e.clientX + 300, y: e.clientY }) }]
                                    : [{ label: 'Create alias…', run: () => setAliasFor({ v, mode: m.id, x: e.clientX + 300, y: e.clientY }) }],
                                });
                              }}>
                                <ValueCell store={store} v={v} mode={m.id} onChange={(val) => setValue(v.id, m.id, val)} onAlias={(x, y) => setAliasFor({ v, mode: m.id, x, y })} />
                              </td>
                            ))}
                            <td className="h-10 border-b border-l border-[#262626]" />
                          </tr>
                        ))}
                    </GroupRows>
                  ))}
                </tbody>
              </table>
              {!vars.length && <div className="px-4 py-6 text-[12.5px] text-[#8c8c8c]">{q || typeFilter !== 'ALL' ? 'Nothing matches.' : 'No variables in this collection yet.'}</div>}
            </div>
            <div className="flex h-11 shrink-0 items-center gap-2 border-t border-[#2f2f2f] px-3">
              <CreateButton onCreate={createVar} />
              {sel.length > 1 && (
                <>
                  <span className="ml-2 text-[12px] text-[#9a9a9a]">{sel.length} selected</span>
                  <button className="h-7 rounded-md bg-[#2c2c2c] px-2 text-[12px] hover:bg-[#383838]" onClick={() => setEditing(`bulk:${sel.join(',')}`)}>
                    Edit variables
                  </button>
                </>
              )}
              <span className="ml-auto text-[11px] text-[#777]">⇧↵ duplicate · ⌫ delete · right-click a value to alias it</span>
            </div>
          </div>

          {editing && <EditPanel store={store} editing={editing} close={() => setEditing(null)} editVars={editVars} onAlias={(v, mode, x, y) => setAliasFor({ v, mode, x, y })} />}
        </div>
      )}

      {menu && <ContextMenu menu={menu} close={() => setMenu(null)} />}
      {aliasFor && (
        <VariablePicker
          ctx={ctx}
          anchor={{ x: aliasFor.x, y: aliasFor.y }}
          title="Create alias"
          close={() => setAliasFor(null)}
          current={isAlias(aliasFor.v.values[aliasFor.mode]) ? (aliasFor.v.values[aliasFor.mode] as { alias: string }).alias : undefined}
          fit={(x) => x.type === aliasFor.v.type && x.id !== aliasFor.v.id && !aliasLoops(store, x.id, aliasFor.v.id)}
          onPick={(x) => setValue(aliasFor.v.id, aliasFor.mode, { alias: x.id })}
        />
      )}
      <input
        ref={importRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f || !col || !importMode_.current) return;
          const text = await f.text();
          let res = { added: 0, updated: 0 };
          try {
            editVars((s) => (res = importMode(s, col.id, importMode_.current!, text, uid)));
            ctx.toast(`Imported: ${res.updated} updated, ${res.added} new`);
          } catch {
            ctx.toast('That file isn’t valid design-token JSON');
          }
        }}
      />
    </div>
  );
}

/* ---------- pieces ---------- */

function aliasLoops(store: VarStore, from: string, target: string, depth = 0): boolean {
  if (from === target) return true;
  if (depth > 16) return true;
  const v = store.vars.find((x) => x.id === from);
  return !!v && Object.values(v.values).some((val) => isAlias(val) && aliasLoops(store, val.alias, target, depth + 1));
}

function detachedValue(store: VarStore, v: Variable, mode: string): VarValue {
  // keep what it showed: the value the alias resolves to in this mode
  let cur: VarValue | undefined = v.values[mode];
  for (let i = 0; i < 16 && isAlias(cur); i++) {
    const t = store.vars.find((x) => x.id === (cur as { alias: string }).alias);
    if (!t) break;
    const col = store.collections.find((c) => c.id === t.collection)!;
    cur = t.values[mode] ?? t.values[col.modes[0].id];
  }
  return isAlias(cur) || cur === undefined ? DEFAULT_VALUE[v.type] : cur;
}

function GroupRows({ title, cols, children }: { title: string; cols: number; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      {title && (
        <tr>
          <td colSpan={cols} className="h-9 border-b border-[#262626] px-3">
            <button className="flex items-center gap-1 text-[12px] font-semibold text-[#d4d4d4]" onClick={() => setOpen((o) => !o)}>
              {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              {title}
            </button>
          </td>
        </tr>
      )}
      {open && children}
    </>
  );
}

function InlineInput({ value, done }: { value: string; done: (v: string | null) => void }) {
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
      defaultValue={value}
      className="h-7 w-full min-w-[120px] rounded border border-[#0D99FF] bg-[#2c2c2c] px-1.5 text-[12.5px] text-white outline-none"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') done(null);
      }}
      onBlur={(e) => done(e.currentTarget.value.trim() || null)}
    />
  );
}

/** One value: colour (swatch + hex + %), number, string, boolean — or an alias pill. */
function ValueCell({ store, v, mode, onChange, onAlias }: { store: VarStore; v: Variable; mode: string; onChange: (v: VarValue) => void; onAlias: (x: number, y: number) => void }) {
  const raw = v.values[mode];
  if (isAlias(raw)) {
    const t = store.vars.find((x) => x.id === raw.alias);
    return (
      <span className="group/al flex h-7 items-center gap-1.5 rounded-md bg-[#2c2c2c] px-2" title={t ? `Alias of ${t.name}` : 'Missing variable'}>
        {t ? <VarIcon v={t} store={store} ctx={{}} size={12} /> : null}
        <button className="min-w-0 flex-1 truncate text-left text-[12px]" onClick={(e) => onAlias(e.clientX + 300, e.clientY)}>
          {t ? t.name : 'Missing'}
        </button>
        <button className="grid size-5 place-items-center rounded text-[#9a9a9a] opacity-0 hover:text-white group-hover/al:opacity-100" title="Detach alias" onClick={() => onChange(detachedValue(store, v, mode))}>
          <Unlink size={11} />
        </button>
      </span>
    );
  }
  if (v.type === 'COLOR') {
    const c: ColorValue = isColor(raw) ? raw : { c: '#000000', a: 1 };
    return (
      <span className="group/c flex h-7 items-center gap-1.5 rounded-md px-1.5 hover:bg-[#2c2c2c]">
        <SwatchPopover color={c.c} opacity={c.a} onPick={(x) => onChange({ ...c, c: x })} onOpacity={(a) => onChange({ ...c, a })} />
        <CommitInput className="w-[64px] uppercase" value={c.c.replace('#', '')} onCommit={(x) => /^[0-9a-f]{6}$/i.test(x.replace('#', '')) && onChange({ ...c, c: `#${x.replace('#', '').toUpperCase()}` })} />
        <CommitInput className="w-[38px] text-right text-[#9a9a9a]" value={`${Math.round(c.a * 100)}%`} onCommit={(x) => !isNaN(parseFloat(x)) && onChange({ ...c, a: Math.max(0, Math.min(100, parseFloat(x))) / 100 })} />
        <button className="ml-auto grid size-5 place-items-center rounded text-[#9a9a9a] opacity-0 hover:text-white group-hover/c:opacity-100" title="Create alias" onClick={(e) => onAlias(e.clientX + 300, e.clientY)}>
          <Link2 size={11} />
        </button>
      </span>
    );
  }
  if (v.type === 'BOOLEAN')
    return (
      <button className="flex h-7 items-center gap-2 rounded-md px-1.5 text-[12px] hover:bg-[#2c2c2c]" onClick={() => onChange(!raw)}>
        <span className="relative h-4 w-7 rounded-full transition-colors" style={{ background: raw ? '#0D99FF' : '#444' }}>
          <span className="absolute top-0.5 size-3 rounded-full bg-white transition-all" style={{ left: raw ? 14 : 2 }} />
        </span>
        {raw ? 'True' : 'False'}
      </button>
    );
  if (v.type === 'EASING') {
    const cur = EASINGS.find((e) => e.id === raw) ?? EASINGS.find((e) => e.id === 'EASE_IN')!;
    return (
      <span className="group/n flex h-7 items-center gap-1.5 rounded-md px-1.5 hover:bg-[#2c2c2c]">
        <Spline size={12} className="shrink-0 text-[#9a9a9a]" />
        <select data-easing-value className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent text-[12px] text-white outline-none" value={cur.id} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.stopPropagation()}>
          {EASINGS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.label}
            </option>
          ))}
        </select>
      </span>
    );
  }
  if (v.type === 'TIMING')
    return (
      <span className="group/n flex h-7 items-center gap-1 rounded-md px-1.5 hover:bg-[#2c2c2c]">
        <CommitInput className="w-full" value={`${typeof raw === 'number' ? raw : 0}ms`} onCommit={(x) => onChange(isNaN(parseFloat(x)) ? 0 : Math.max(0, Math.round(parseFloat(x) * (/s$/i.test(x.trim()) && !/ms$/i.test(x.trim()) ? 1000 : 1))))} />
      </span>
    );
  return (
    <span className="group/n flex h-7 items-center gap-1 rounded-md px-1.5 hover:bg-[#2c2c2c]">
      <CommitInput className="w-full" value={String(raw ?? '')} onCommit={(x) => onChange(v.type === 'FLOAT' ? (isNaN(parseFloat(x)) ? 0 : Math.round(parseFloat(x) * 100) / 100) : x)} />
      <button className="grid size-5 shrink-0 place-items-center rounded text-[#9a9a9a] opacity-0 hover:text-white group-hover/n:opacity-100" title="Create alias" onClick={(e) => onAlias(e.clientX + 300, e.clientY)}>
        <Link2 size={11} />
      </button>
    </span>
  );
}

function CommitInput({ value, onCommit, className }: { value: string; onCommit: (v: string) => void; className?: string }) {
  const [t, setT] = useState(value);
  useEffect(() => setT(value), [value]);
  return (
    <input
      className={`min-w-0 bg-transparent text-[12px] text-white outline-none focus:rounded focus:bg-[#2c2c2c] focus:ring-1 focus:ring-[#0D99FF] ${className ?? ''}`}
      value={t}
      onChange={(e) => setT(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => t !== value && onCommit(t)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') setT(value);
      }}
    />
  );
}

function CreateButton({ onCreate }: { onCreate: (t: VarType) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button className="flex h-8 items-center gap-1.5 rounded-md bg-[#2c2c2c] px-3 text-[12px] hover:bg-[#383838]" onClick={() => setOpen((o) => !o)}>
        <Plus size={13} /> Create variable
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-10 left-0 z-20 w-[160px] rounded-lg bg-[#2c2c2c] py-1 shadow-2xl ring-1 ring-black/50">
            {(Object.keys(TYPE_LABEL) as VarType[]).map((t) => (
              <button key={t} className="flex h-8 w-full items-center gap-2 px-3 text-left text-[12.5px] hover:bg-[#0D99FF]" onClick={() => (setOpen(false), onCreate(t))}>
                {t === 'COLOR' ? <span className="size-3 rounded-[3px] bg-gradient-to-br from-pink-400 to-sky-400" /> : (() => { const I = TYPE_ICON[t]!; return <I size={13} />; })()}
                {TYPE_LABEL[t]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ContextMenu({ menu, close }: { menu: Menu; close: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-[95]" onPointerDown={close} onContextMenu={(e) => (e.preventDefault(), close())} />
      <div className="fixed z-[96] min-w-[200px] rounded-lg bg-[#2c2c2c] py-1 text-[12.5px] shadow-2xl ring-1 ring-black/50" style={{ left: Math.min(menu.x, window.innerWidth - 220), top: Math.min(menu.y, window.innerHeight - menu.items.length * 30 - 20) }}>
        {menu.items.map((it, i) =>
          it === '-' ? (
            <div key={i} className="my-1 h-px bg-[#3a3a3a]" />
          ) : (
            <button
              key={i}
              className="flex h-7 w-full items-center px-3 text-left hover:bg-[#0D99FF]"
              style={{ color: it.danger ? '#ff8a80' : undefined }}
              onClick={() => {
                close();
                it.run();
              }}
            >
              {it.label}
            </button>
          ),
        )}
      </div>
    </>
  );
}

/** Figma's "Edit variable" dialog: a floating card beside the row with Details / Scope tabs (one or many). */
function EditPanel({ store, editing, close, editVars, onAlias }: { store: VarStore; editing: string; close: () => void; editVars: (fn: (s: VarStore) => void) => void; onAlias: (v: Variable, mode: string, x: number, y: number) => void }) {
  const ids = editing.startsWith('bulk:') ? editing.slice(5).split(',') : [editing];
  const vs = ids.map((id) => store.vars.find((v) => v.id === id)).filter((v): v is Variable => !!v);
  const [tab, setTab] = useState<'details' | 'scope'>('details');
  const [platformMenu, setPlatformMenu] = useState(false);
  // code platforms are added one at a time (Figma's Code syntax +); those with a value show
  const [shown, setShown] = useState<('WEB' | 'ANDROID' | 'iOS')[]>([]);
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 140, right: 16 });
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // beside the row being edited, inside the table's right edge (Figma)
    const row = document.querySelector<HTMLElement>(`[data-var-row="${ids[0]}"]`);
    const r = row?.getBoundingClientRect();
    const h = ref.current?.offsetHeight ?? 360;
    const top = r ? Math.max(8, Math.min(r.bottom - 8, window.innerHeight - h - 8)) : 140;
    const right = r ? Math.max(8, window.innerWidth - r.right + 2) : 16;
    setPos({ top, right });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, tab]);
  // a click outside closes it — but not one in a popover it opened (colour, alias)
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || ref.current?.contains(t)) return;
      const f = t.closest('.fixed');
      if (f && !f.hasAttribute('data-vars-shell')) return;
      close();
    };
    window.addEventListener('pointerdown', down, true);
    return () => window.removeEventListener('pointerdown', down, true);
  }, [close]);
  if (!vs.length) return null;
  const v = vs[0];
  const bulk = vs.length > 1;
  const col = store.collections.find((c) => c.id === v.collection)!;
  const sameType = vs.every((x) => x.type === v.type);
  const scopes = sameType ? SCOPES[v.type] : [];
  const has = (x: Variable, id: string) => x.scopes.includes('ALL') || x.scopes.includes(id);
  const on = (id: string) => vs.every((x) => has(x, id));
  const all = vs.every((x) => x.scopes.includes('ALL') || (scopes.length > 0 && scopes.every((sc) => x.scopes.includes(sc.id))));
  const none = vs.every((x) => !x.scopes.length);
  const setScopes = (fn: (cur: string[]) => string[]) => editVars((s) => ids.forEach((id) => { const x = s.vars.find((y) => y.id === id)!; x.scopes = fn(x.scopes); }));
  // a child stays editable while "all" is on: unticking one expands ALL into the rest (Figma: the master turns mixed)
  const toggle = (ids_: string[], checked: boolean) =>
    setScopes((cur) => {
      const expanded = cur.includes('ALL') ? scopes.map((sc) => sc.id) : cur;
      const next = checked ? [...new Set([...expanded, ...ids_])] : expanded.filter((x) => !ids_.includes(x));
      return scopes.length && scopes.every((sc) => next.includes(sc.id)) ? ['ALL'] : next;
    });
  const platforms = [...new Set([...shown, ...(['WEB', 'ANDROID', 'iOS'] as const).filter((p) => vs.some((x) => x.codeSyntax?.[p]))])];
  const pName = (p: 'WEB' | 'ANDROID' | 'iOS') => (p === 'WEB' ? 'Web' : p === 'ANDROID' ? 'Android' : 'iOS');
  const fillIds = ['FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL'];
  const Check = ({ checked, mixed, onChange, children, indent, testid }: { checked: boolean; mixed?: boolean; onChange: (c: boolean) => void; children: ReactNode; indent?: boolean; testid?: string }) => (
    <label className={`flex h-8 items-center gap-2.5 ${indent ? 'pl-6' : ''}`} data-scope={testid}>
      <input
        type="checkbox"
        className="size-[14px] accent-[#0D99FF]"
        checked={checked && !mixed}
        ref={(el) => {
          if (el) el.indeterminate = !!mixed;
        }}
        onChange={(e) => onChange(mixed ? true : e.target.checked)}
      />
      {children}
    </label>
  );
  return (
    <>
      <div
        ref={ref}
        data-var-edit
        role="dialog"
        aria-label={bulk ? `Edit ${vs.length} variables` : 'Edit variable'}
        className="fixed z-[91] w-[280px] overflow-hidden rounded-[13px] bg-[#2c2c2c] text-[12px] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40"
        style={{ top: pos.top, right: pos.right }}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') close();
        }}
      >
        <div className="flex h-10 items-center gap-1 border-b border-[#3a3a3a] px-2">
          {(['details', 'scope'] as const).map((t) => (
            <button key={t} data-var-tab={t} className="h-6 rounded-[5px] px-2 text-[11.5px] font-medium" style={{ background: tab === t ? '#3a3a3a' : undefined, color: tab === t ? '#fff' : '#9a9a9a' }} onClick={() => setTab(t)}>
              {t === 'details' ? 'Details' : 'Scope'}
            </button>
          ))}
          <button className="ml-auto grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={close} aria-label="Close">
            <X size={14} />
          </button>
        </div>
        {tab === 'details' ? (
          <div className="flex flex-col">
            {!bulk && (
              <div className="flex flex-col gap-2 border-b border-[#3a3a3a] px-4 py-3">
                <div className="grid grid-cols-[84px_1fr] items-center gap-2">
                  <span className="text-[#b3b3b3]">Name</span>
                  <CommitInput className="h-7 w-full rounded-[5px] border border-[#444] px-2" value={v.name} onCommit={(x) => x.trim() && editVars((s) => (s.vars.find((y) => y.id === v.id)!.name = x.split('/').map((p) => p.trim()).filter(Boolean).join('/')))} />
                </div>
                <div className="grid grid-cols-[84px_1fr] items-center gap-2">
                  <span className="text-[#b3b3b3]">Description</span>
                  <textarea
                    rows={1}
                    className="min-h-[28px] w-full resize-none rounded-[5px] border border-[#444] bg-transparent px-2 py-1 text-[12px] text-white outline-none focus:border-[#0D99FF]"
                    defaultValue={v.description ?? ''}
                    key={v.id}
                    placeholder="How to use this variable"
                    onKeyDown={(e) => e.stopPropagation()}
                    onBlur={(e) => editVars((s) => (s.vars.find((y) => y.id === v.id)!.description = e.currentTarget.value.trim() || undefined))}
                  />
                </div>
              </div>
            )}
            {!bulk && (
              <div className="flex flex-col gap-1 border-b border-[#3a3a3a] px-4 py-3">
                <div className="mb-1 font-semibold">Values</div>
                {col.modes.map((m) => (
                  <div key={m.id} className="grid grid-cols-[84px_1fr] items-center gap-2">
                    <span className="truncate text-[#b3b3b3]">{m.name}</span>
                    <ValueCell store={store} v={v} mode={m.id} onChange={(val) => editVars((s) => (s.vars.find((y) => y.id === v.id)!.values[m.id] = val))} onAlias={(x, y) => onAlias(v, m.id, x, y)} />
                  </div>
                ))}
              </div>
            )}
            {!bulk && (
              <div className="relative flex flex-col gap-1.5 border-b border-[#3a3a3a] px-4 py-3">
                <div className="flex items-center">
                  <span className="font-semibold">Code syntax</span>
                  <button data-code-add className="ml-auto grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white disabled:opacity-30" disabled={platforms.length === 3} title="Add code syntax" onClick={() => setPlatformMenu((o) => !o)}>
                    <Plus size={14} />
                  </button>
                </div>
                {platformMenu && (
                  <div className="absolute right-3 top-10 z-10 w-[140px] rounded-lg bg-[#1e1e1e] py-1 shadow-2xl ring-1 ring-black/50">
                    {(['WEB', 'ANDROID', 'iOS'] as const)
                      .filter((p) => !platforms.includes(p))
                      .map((p) => (
                        <button key={p} className="flex h-7 w-full items-center px-3 text-left hover:bg-[#0D99FF]" onClick={() => (setPlatformMenu(false), setShown((x) => [...x, p]))}>
                          {pName(p)}
                        </button>
                      ))}
                  </div>
                )}
                {platforms.map((p) => (
                  <div key={p} data-code-platform={p} className="grid grid-cols-[64px_1fr_24px] items-center gap-2">
                    <span className="text-[#b3b3b3]">{pName(p)}</span>
                    <CommitInput
                      className="h-7 w-full rounded-[5px] border border-[#444] px-2 font-mono text-[11px]"
                      value={v.codeSyntax?.[p] ?? ''}
                      onCommit={(x) => editVars((s) => { const y = s.vars.find((z) => z.id === v.id)!; y.codeSyntax = { ...(y.codeSyntax ?? {}), [p]: x.trim() || undefined }; })}
                    />
                    <button
                      className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white"
                      title={`Remove ${pName(p)}`}
                      onClick={() => {
                        setShown((x) => x.filter((y) => y !== p));
                        editVars((s) => { const y = s.vars.find((z) => z.id === v.id)!; if (y.codeSyntax) { delete y.codeSyntax[p]; if (!Object.keys(y.codeSyntax).length) y.codeSyntax = undefined; } });
                      }}
                    >
                      <span className="block h-px w-2.5 bg-current" />
                    </button>
                  </div>
                ))}
                {platforms.length > 0 && <div className="truncate font-mono text-[10.5px] text-[#8c8c8c]">{platforms.map((p) => codeName(v, p)).join(' · ')}</div>}
              </div>
            )}
            <label className="flex h-11 items-center gap-2.5 px-4">
              <input type="checkbox" className="size-[14px] accent-[#0D99FF]" checked={vs.every((x) => x.hidden)} onChange={(e) => editVars((s) => ids.forEach((id) => (s.vars.find((y) => y.id === id)!.hidden = e.target.checked || undefined)))} />
              Hide from publishing
            </label>
          </div>
        ) : (
          <div className="flex flex-col px-4 py-3">
            {!sameType || !scopes.length ? (
              <div className="py-1 text-[#9a9a9a]">{!sameType ? 'Select variables of one type to edit scope.' : v.type === 'BOOLEAN' ? 'Boolean variables can be used on layer visibility.' : `${TYPE_LABEL[v.type]} variables are used in prototype transitions.`}</div>
            ) : (
              <>
                <div className="mb-1 font-semibold">{TYPE_LABEL[v.type]} scope</div>
                <Check testid="ALL" checked={all} mixed={!all && !none} onChange={(c) => setScopes(() => (c ? ['ALL'] : []))}>
                  Show in all supported properties
                </Check>
                {v.type === 'COLOR' ? (
                  <>
                    <Check testid="FILL" checked={fillIds.every(on)} mixed={!fillIds.every(on) && fillIds.some(on)} onChange={(c) => toggle(fillIds, c)}>
                      Fill
                    </Check>
                    {[
                      ['FRAME_FILL', 'Frame'],
                      ['SHAPE_FILL', 'Shape'],
                      ['TEXT_FILL', 'Text'],
                    ].map(([id, label]) => (
                      <Check key={id} testid={id} indent checked={on(id)} onChange={(c) => toggle([id], c)}>
                        {label}
                      </Check>
                    ))}
                    <Check testid="STROKE_COLOR" checked={on('STROKE_COLOR')} onChange={(c) => toggle(['STROKE_COLOR'], c)}>
                      Stroke
                    </Check>
                    <Check testid="EFFECT_COLOR" checked={on('EFFECT_COLOR')} onChange={(c) => toggle(['EFFECT_COLOR'], c)}>
                      Effects
                    </Check>
                  </>
                ) : (
                  scopes.map((sc) => (
                    <Check key={sc.id} testid={sc.id} checked={on(sc.id)} onChange={(c) => toggle([sc.id], c)}>
                      {sc.label}
                    </Check>
                  ))
                )}
                {none && <div className="mt-2 rounded-md bg-[#3a2e10] px-2 py-1.5 text-[11.5px] text-[#FBC56B]">No scopes: this variable won’t appear in any picker (useful for primitives that only feed aliases).</div>}
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8c8c8c]">{label}</div>
    {children}
  </div>
);
