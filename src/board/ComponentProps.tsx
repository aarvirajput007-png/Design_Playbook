/* Figma's component-property workflows: the Properties list on a main component or set (create / rename /
   edit / unused warning), the property dialogs (Boolean, Text, Instance swap with preferred instances, Slot),
   the shared component chooser (Swap instance / Choose instance / Select instances) and the property rows of an
   instance (variant listbox, boolean, text, instance swap, slot), each with its variable button and reset. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, CircleAlert, Component, Diamond, Folder, Hexagon, Info, LayoutGrid, List, Minus, Plus, RotateCcw, SlidersHorizontal, SquarePlus, ToggleLeft, Type, Unlink, X } from 'lucide-react';
import { runAction, type EditorCtx } from './actions';
import { PROP_DEFAULT_NAME, addProp, addToSlot, addVariantProperty, freePropName, ownSlotContent, propOwnerOf, removeProp, renameVariantProperty, setProperties, slotsOfInstance, updateProp, usedProps, variantProps } from './doc';
import { Popover, useEscape } from './SystemPanel';
import { Thumb } from './render';
import { VariablePicker } from './VarPicker';
import { C, IconBtn } from './ui';
import type { BNode, BoardDoc, ComponentProp, PropValue } from './types';

type PType = ComponentProp['type'];

export const PROP_ICON: Record<PType | 'VARIANT', (p: { size?: number; className?: string }) => ReactNode> = {
  VARIANT: (p) => <Diamond size={p.size ?? 12} className={p.className} />,
  BOOLEAN: (p) => <ToggleLeft size={p.size ?? 12} className={p.className} />,
  TEXT: (p) => <Type size={p.size ?? 12} className={p.className} />,
  INSTANCE_SWAP: (p) => <Component size={p.size ?? 12} className={p.className} />,
  SLOT: (p) => <SquarePlus size={p.size ?? 12} className={p.className} />,
};
const TYPE_WORD: Record<PType, string> = { BOOLEAN: 'boolean', TEXT: 'text', INSTANCE_SWAP: 'instance swap', SLOT: 'slot' };

/** The right panel's left edge: Figma's property dialogs sit against it. */
function panelLeft(el: Element | null): number {
  const aside = el?.closest('aside');
  return aside ? aside.getBoundingClientRect().left : window.innerWidth - 264;
}

/* ---------- the components of the file, as the choosers list them ---------- */

export interface CompEntry {
  /** what gets inserted / swapped to: a standalone main, or a set's default (first) variant */
  target: string;
  /** the asset: the main, or the set */
  key: string;
  name: string;
  variants: number;
  page: string;
}

export function componentEntries(doc: BoardDoc): CompEntry[] {
  const out: CompEntry[] = [];
  for (const p of doc.pages) {
    const walk = (ids: string[]) => {
      for (const id of ids) {
        const x = doc.nodes[id];
        if (!x || x.mainRef) continue;
        if (x.type === 'COMPONENT_SET') {
          if (x.children[0]) out.push({ target: x.children[0], key: x.id, name: x.name, variants: x.children.length, page: p.id });
        } else if (x.type === 'COMPONENT') out.push({ target: x.id, key: x.id, name: x.name, variants: 0, page: p.id });
        else if (x.type !== 'INSTANCE') walk(x.children);
      }
    };
    walk(p.children);
  }
  return out;
}

/** The asset a component id belongs to (a variant → its set). */
export function assetKey(doc: BoardDoc, id: string | undefined): string | undefined {
  if (!id) return undefined;
  const n = doc.nodes[id];
  return n && doc.nodes[n.parent]?.type === 'COMPONENT_SET' ? n.parent : id;
}

/* ---------- chooser view settings (Figma: Grid / List / Show subfolders), remembered for the session ---------- */

/* the choosers open as a list, Assets as a grid (as in Figma); each remembers its own choice */
type ViewKind = 'chooser' | 'assets';
const views: Record<ViewKind, { grid: boolean; folders: boolean }> = { chooser: { grid: false, folders: true }, assets: { grid: true, folders: true } };
const viewSubs = new Set<() => void>();
export function useView(kind: ViewKind = 'chooser') {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((x) => x + 1);
    viewSubs.add(f);
    return () => void viewSubs.delete(f);
  }, []);
  return {
    ...views[kind],
    set(patch: Partial<{ grid: boolean; folders: boolean }>) {
      Object.assign(views[kind], patch);
      viewSubs.forEach((f) => f());
    },
  };
}

function MenuShell({ children, close, className, style }: { children: ReactNode; close: () => void; className?: string; style?: React.CSSProperties }) {
  useEscape(close);
  return (
    <>
      <div className="fixed inset-0 z-[80]" onPointerDown={(e) => (e.stopPropagation(), close())} />
      <div data-cmp-dialog role="menu" className={`z-[81] rounded-lg bg-[#1E1E1E] py-1.5 text-[12px] text-white shadow-2xl ring-1 ring-black/40 ${className ?? ''}`} style={style} onPointerDown={(e) => e.stopPropagation()}>
        {children}
      </div>
    </>
  );
}

function MenuItem({ checked, onClick, children, disabled }: { checked?: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button role="menuitemcheckbox" aria-checked={!!checked} disabled={disabled} className="flex h-6 w-full items-center gap-2 px-2 text-left hover:bg-[#0D99FF] disabled:text-[#7a7a7a] disabled:hover:bg-transparent" onClick={onClick}>
      <span className="grid w-3 place-items-center">{checked && <Check size={11} />}</span>
      {children}
    </button>
  );
}

/** Figma's source selector + Settings row under a chooser's search. */
function ChooserToolbar() {
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const r = ref.current?.getBoundingClientRect();
  return (
    <div ref={ref} className="relative flex h-10 shrink-0 items-center justify-between border-b border-[#3a3a3a] px-2">
      <button className="flex h-7 items-center gap-1 rounded-[5px] border border-[#444] px-2 text-[11.5px] text-white hover:bg-[#383838]" aria-haspopup="menu" onClick={() => setMenu(true)}>
        Created in this file <ChevronDown size={11} className="text-[#b3b3b3]" />
      </button>
      <ViewSettings />
      {menu && r && (
        <MenuShell close={() => setMenu(false)} className="fixed w-[200px]" style={{ left: r.left + 8, top: r.top + 36 }}>
          <MenuItem checked onClick={() => setMenu(false)}>
            Created in this file
          </MenuItem>
        </MenuShell>
      )}
    </div>
  );
}

/** The Settings button of a component browser: Grid / List / Show subfolders (shared by Assets and the choosers). */
export function ViewSettings({ kind = 'chooser' }: { kind?: ViewKind }) {
  const v = useView(kind);
  const [menu, setMenu] = useState<DOMRect | null>(null);
  return (
    <>
      <button className="grid size-7 shrink-0 place-items-center rounded-[5px] text-[#e6e6e6] hover:bg-[#383838]" title="Settings" aria-label="Settings" aria-haspopup="menu" style={menu ? { color: '#0D99FF' } : undefined} onClick={(e) => setMenu(e.currentTarget.getBoundingClientRect())}>
        <SlidersHorizontal size={13} />
      </button>
      {menu && (
        <MenuShell close={() => setMenu(null)} className="fixed w-[170px]" style={{ left: Math.min(menu.right - 170, window.innerWidth - 178), top: menu.bottom + 4 }}>
          <MenuItem checked={v.grid} onClick={() => (v.set({ grid: true }), setMenu(null))}>
            <LayoutGrid size={12} /> Grid
          </MenuItem>
          <MenuItem checked={!v.grid} onClick={() => (v.set({ grid: false }), setMenu(null))}>
            <List size={12} /> List
          </MenuItem>
          <MenuItem checked={v.folders} onClick={() => (v.set({ folders: !v.folders }), setMenu(null))}>
            <Folder size={12} /> Show subfolders
          </MenuItem>
        </MenuShell>
      )}
    </>
  );
}

/**
 * The component chooser Figma opens from an instance's name (Swap instance), an instance-swap value (Choose
 * instance) and Preferred instances (Select instances, with checkboxes and Select all instances).
 */
export function ComponentChooser({
  doc,
  title,
  anchor,
  close,
  exclude,
  current,
  preferred,
  multi,
  onPick,
  onToggle,
  onAll,
}: {
  doc: BoardDoc;
  title: string;
  anchor: { x: number; y: number };
  close: () => void;
  /** asset keys never offered (the component itself: it can't contain itself) */
  exclude?: string[];
  /** the asset key shown as current */
  current?: string;
  /** asset keys listed first, under "Preferred" */
  preferred?: string[];
  /** multi-select: asset keys checked */
  multi?: Set<string>;
  onPick?: (e: CompEntry) => void;
  onToggle?: (e: CompEntry, on: boolean) => void;
  onAll?: (entries: CompEntry[], on: boolean) => void;
}) {
  const v = useView();
  const all = useMemo(() => componentEntries(doc).filter((e) => !exclude?.includes(e.key)), [doc, exclude]);
  const pages = new Map(doc.pages.map((p) => [p.id, p.name]));
  return (
    <Popover title={title} close={close} anchor={anchor} width={240} height={440} placeholder="Search in this library" toolbar={<ChooserToolbar />}>
      {(q: string) => {
        const needle = q.trim().toLowerCase();
        const hits = all.filter((e) => {
          if (!needle) return true;
          if (e.name.toLowerCase().includes(needle)) return true;
          // a set is found by its variants' values too
          return e.variants > 0 && (doc.nodes[e.key]?.children ?? []).some((c) => (doc.nodes[c]?.name ?? '').toLowerCase().includes(needle));
        });
        if (!hits.length)
          return (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-4 py-16 text-center text-[12px] text-[#e6e6e6]">
              {needle ? `No results for '${q.trim()}'` : 'No components in this file yet'}
            </div>
          );
        const pref = preferred?.length ? hits.filter((e) => preferred.includes(e.key)) : [];
        const rest = pref.length ? hits.filter((e) => !preferred!.includes(e.key)) : hits;
        const groups: { label?: string; list: CompEntry[] }[] = [];
        if (pref.length) groups.push({ label: 'Preferred', list: pref });
        if (v.folders && new Set(rest.map((e) => e.page)).size > 1) for (const pid of new Set(rest.map((e) => e.page))) groups.push({ label: pages.get(pid), list: rest.filter((e) => e.page === pid) });
        else if (rest.length) groups.push({ label: pref.length ? 'Created in this file' : undefined, list: rest });
        const tile = (e: CompEntry) => {
          const isCur = current === e.key;
          const checked = multi?.has(e.key);
          const act = () => (multi ? onToggle?.(e, !checked) : onPick?.(e));
          const thumb = (size: number) => (
            <span className="block overflow-hidden rounded-[5px] bg-[#1e1e1e]" style={{ width: size, height: size, boxShadow: isCur || checked ? '0 0 0 2px #0D99FF' : undefined }}>
              <Thumb doc={doc} ids={[e.target]} width={size} height={size} />
            </span>
          );
          const label = e.variants ? `${e.name}, includes ${e.variants} variants` : e.name;
          if (v.grid)
            return (
              <button key={e.key} className="grid place-items-center rounded-md p-1 hover:bg-[#383838]" title={e.variants ? `${e.name}\nIncludes ${e.variants} variants` : e.name} aria-label={e.name} aria-pressed={multi ? !!checked : isCur} onClick={act}>
                {thumb(64)}
              </button>
            );
          return (
            <button key={e.key} className="flex h-12 w-full items-center gap-3 rounded-md px-2 text-left text-[12px] text-white hover:bg-[#383838]" style={checked ? { background: '#2F3B4E' } : undefined} title={label} aria-label={e.name} aria-pressed={multi ? !!checked : isCur} onClick={act}>
              {thumb(40)}
              <span className="min-w-0 flex-1 truncate">{e.name}</span>
              {multi && (
                <span className="grid size-4 shrink-0 place-items-center rounded-[3px] border" style={{ background: checked ? '#0D99FF' : 'transparent', borderColor: checked ? '#0D99FF' : '#6a6a6a' }}>
                  {checked && <Check size={11} />}
                </span>
              )}
            </button>
          );
        };
        const allOn = multi ? hits.every((e) => multi.has(e.key)) : false;
        const someOn = multi ? hits.some((e) => multi.has(e.key)) : false;
        return (
          <div className="flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">
              {groups.map((g, i) => (
                <div key={i} className="mb-1">
                  {g.label && <div className="px-2 pb-1 pt-2 text-[11px] text-[#8c8c8c]">{g.label}</div>}
                  <div className={v.grid ? 'grid grid-cols-3 gap-1' : 'flex flex-col'}>{g.list.map(tile)}</div>
                </div>
              ))}
            </div>
            {multi && (
              <button className="flex h-11 shrink-0 items-center justify-between border-t border-[#3a3a3a] px-4 text-[12px] text-white hover:bg-[#333]" onClick={() => onAll?.(hits, !allOn)}>
                Select all instances
                <span className="grid size-4 place-items-center rounded-[3px] border" style={{ background: someOn ? '#0D99FF' : 'transparent', borderColor: someOn ? '#0D99FF' : '#6a6a6a' }}>
                  {allOn ? <Check size={11} /> : someOn ? <Minus size={11} /> : null}
                </span>
              </button>
            )}
          </div>
        );
      }}
    </Popover>
  );
}

/* ---------- small controls ---------- */

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className="relative h-4 w-7 shrink-0 rounded-full transition-colors" style={{ background: on ? '#0D99FF' : '#5a5a5a' }} onClick={() => onChange(!on)}>
      <span className="absolute top-0.5 size-3 rounded-full bg-white transition-all" style={{ left: on ? 14 : 2 }} />
    </button>
  );
}

function Checkbox({ checked, onChange, children, disabled, hint }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; disabled?: boolean; hint?: string }) {
  return (
    <label className={`flex h-7 items-center gap-2 text-[11.5px] ${disabled ? 'text-[#6f6f6f]' : 'text-[#e6e6e6]'}`}>
      <input type="checkbox" className="size-3.5 accent-[#0D99FF]" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="flex-1">{children}</span>
      {hint && (
        <span title={hint} className="text-[#8c8c8c]">
          <Info size={12} />
        </span>
      )}
    </label>
  );
}

const FIELD = 'h-7 w-full min-w-0 rounded-[5px] border border-transparent px-2 text-[11.5px] text-white outline-none hover:border-[#4a4a4a] focus:!border-[#0D99FF]';

/** A text input that commits on Enter / blur and reverts on Escape (without closing the dialog first). */
function Field({ value, onCommit, placeholder, autoSelect, invalid, title, inputRef, onLive, multiline, data }: { value: string; onCommit: (v: string) => void; placeholder?: string; autoSelect?: boolean; invalid?: boolean; title?: string; inputRef?: React.Ref<HTMLInputElement>; onLive?: (v: string) => void; multiline?: boolean; data?: string }) {
  const [t, setT] = useState(value);
  useEffect(() => setT(value), [value]);
  const props = {
    className: `${FIELD} ${invalid ? '!border-[#F24822]' : ''}`,
    style: { background: C.field },
    value: t,
    placeholder,
    title,
    'aria-invalid': invalid || undefined,
    ...(data ? { [data]: '' } : {}),
    onFocus: autoSelect ? (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => e.currentTarget.select() : undefined,
    onBlur: () => t !== value && onCommit(t),
  };
  if (multiline)
    return (
      <textarea
        {...props}
        rows={1}
        className={`${props.className} h-auto min-h-7 resize-none py-1.5 leading-[16px]`}
        onChange={(e) => (setT(e.target.value), onLive?.(e.target.value))}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter' && !e.shiftKey) (e.preventDefault(), e.currentTarget.blur());
        }}
      />
    );
  return (
    <input
      {...props}
      ref={inputRef}
      autoFocus={autoSelect}
      onChange={(e) => (setT(e.target.value), onLive?.(e.target.value))}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
    />
  );
}

/** Figma's anchored listbox (the variant value chooser on an instance): the current value checked. */
export function ListBox({ value, options, onChange, label }: { value: string; options: string[]; onChange: (v: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);
  const r = open ? ref.current?.getBoundingClientRect() : undefined;
  const choose = (v: string) => (setOpen(false), v !== value && onChange(v), ref.current?.focus());
  return (
    <>
      <button
        ref={ref}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className="flex h-7 w-full min-w-0 items-center gap-1 rounded-[5px] border border-transparent px-2 text-left text-[11px] text-white hover:border-[#4a4a4a] focus:!border-[#0D99FF] focus:outline-none"
        style={{ background: C.field }}
        onClick={() => (setHi(Math.max(0, options.indexOf(value))), setOpen((o) => !o))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ') (e.preventDefault(), e.stopPropagation(), setHi(Math.max(0, options.indexOf(value))), setOpen(true));
        }}
      >
        <span className="min-w-0 flex-1 truncate">{value}</span>
        <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
      </button>
      {open && r && (
        <ListBoxMenu
          rect={r}
          options={options}
          value={value}
          hi={hi}
          setHi={setHi}
          choose={choose}
          close={() => (setOpen(false), ref.current?.focus())}
        />
      )}
    </>
  );
}

function ListBoxMenu({ rect, options, value, hi, setHi, choose, close }: { rect: DOMRect; options: string[]; value: string; hi: number; setHi: (i: number) => void; choose: (v: string) => void; close: () => void }) {
  useEscape(close);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  // Figma opens the list over the field with the current value on the field's line
  const idx = Math.max(0, options.indexOf(value));
  const top = Math.max(8, Math.min(rect.top - 6 - idx * 24, window.innerHeight - options.length * 24 - 20));
  return (
    <>
      <div className="fixed inset-0 z-[80]" onPointerDown={(e) => (e.stopPropagation(), close())} />
      <div
        ref={ref}
        data-cmp-dialog
        role="listbox"
        tabIndex={-1}
        className="fixed z-[81] rounded-lg bg-[#1E1E1E] p-1.5 text-[12px] text-white shadow-2xl outline-none ring-1 ring-black/40"
        style={{ left: rect.left - 8, top, minWidth: rect.width + 16 }}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'ArrowDown') (e.preventDefault(), setHi(Math.min(options.length - 1, hi + 1)));
          if (e.key === 'ArrowUp') (e.preventDefault(), setHi(Math.max(0, hi - 1)));
          if (e.key === 'Enter' || e.key === ' ') (e.preventDefault(), choose(options[hi]));
        }}
      >
        {options.map((o, i) => (
          <button key={o} role="option" aria-selected={o === value} className="flex h-6 w-full items-center gap-1.5 rounded-[4px] pl-1.5 pr-3 text-left" style={{ background: i === hi ? '#0D99FF' : undefined }} onPointerEnter={() => setHi(i)} onClick={() => choose(o)}>
            <span className="grid w-3 place-items-center">{o === value && <Check size={11} />}</span>
            {o}
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- the property dialog (create / edit) ---------- */

interface DialogState {
  mode: 'create' | 'edit';
  type: PType;
  propId?: string;
  x: number;
  y: number;
  /** focus goes back here when the dialog closes */
  back?: HTMLElement | null;
}

function NumberBox({ value, onChange, invalid, tip, label }: { value?: number; onChange: (v: number | undefined) => void; invalid?: boolean; tip?: string; label: string }) {
  const [t, setT] = useState(value == null ? '' : String(value));
  useEffect(() => setT(value == null ? '' : String(value)), [value]);
  const commit = (raw: string) => {
    const n = Math.round(Number(raw));
    onChange(raw.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : n);
  };
  return (
    <span className="relative flex w-[120px] items-center">
      <input
        aria-label={label}
        aria-invalid={invalid || undefined}
        className={`${FIELD} pr-6 ${invalid ? '!border-[#F24822]' : ''}`}
        style={{ background: C.field }}
        placeholder="None"
        inputMode="numeric"
        value={t}
        title={invalid ? tip : undefined}
        onChange={(e) => (setT(e.target.value), commit(e.target.value))}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const n = Math.max(0, (value ?? 0) + (e.key === 'ArrowUp' ? 1 : -1));
            onChange(n);
          }
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
      {invalid && (
        <span className="absolute right-2 text-[#F24822]" title={tip}>
          <CircleAlert size={12} />
        </span>
      )}
    </span>
  );
}

function PreferredList({ doc, ids, onRemove }: { doc: BoardDoc; ids: string[]; onRemove: (id: string) => void }) {
  const v = useView();
  if (!ids.length) return null;
  return (
    <div className={v.grid ? 'grid grid-cols-4 gap-1 px-4 pb-2' : 'flex flex-col px-2 pb-2'}>
      {ids.map((k) => {
        const e = componentEntries(doc).find((x) => x.key === k);
        if (!e) return null;
        return (
          <div key={k} className={`group relative flex items-center gap-3 rounded-md ${v.grid ? 'justify-center p-1' : 'h-12 px-2'} hover:bg-[#383838]`} title={e.name}>
            <span className="block overflow-hidden rounded-[5px] bg-[#1e1e1e]" style={{ width: 40, height: 40 }}>
              <Thumb doc={doc} ids={[e.target]} width={40} height={40} />
            </span>
            {!v.grid && <span className="min-w-0 flex-1 truncate text-[12px] text-white">{e.name}</span>}
            <button className="grid size-6 place-items-center rounded text-[#b3b3b3] opacity-0 hover:bg-[#444] hover:text-white group-hover:opacity-100" title="Remove from preferred" onClick={() => onRemove(k)}>
              <Minus size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function PropDialog({ ctx, ownerId, state, close }: { ctx: EditorCtx; ownerId: string; state: DialogState; close: () => void }) {
  const st = ctx.store;
  const doc = st.doc;
  const owner = propOwnerOf(doc, ownerId) ?? ownerId;
  const existing = state.propId ? (doc.nodes[owner]?.props ?? []).find((p) => p.id === state.propId) : undefined;
  const type = existing?.type ?? state.type;
  // create: a draft the dialog edits until "Create property"; edit: every change applies at once (Figma)
  const [draft, setDraft] = useState<ComponentProp>(() => existing ?? { id: '', name: freePropName(doc, owner, PROP_DEFAULT_NAME[type]), type, default: type === 'BOOLEAN' ? true : '' });
  const [nameLive, setNameLive] = useState(draft.name);
  const [chooser, setChooser] = useState<null | { kind: 'value' | 'preferred'; x: number; y: number }>(null);
  const p = state.mode === 'edit' ? (existing ?? draft) : draft;
  const set = (patch: Partial<ComponentProp>) => {
    if (state.mode === 'edit' && existing) st.edit((d) => updateProp(d, owner, existing.id, patch));
    else setDraft((x) => ({ ...x, ...patch }));
  };
  const finish = () => {
    close();
    state.back?.focus();
  };
  useEscape(finish);
  const others = (doc.nodes[owner]?.props ?? []).filter((x) => x.id !== existing?.id).map((x) => x.name);
  const variantNames = doc.nodes[owner]?.type === 'COMPONENT_SET' ? Object.keys(setProperties(doc, owner)) : [];
  const nm = nameLive.trim();
  const nameError = !nm ? 'Enter a property name' : others.includes(nm) || variantNames.includes(nm) ? 'A property with this name already exists' : '';
  const minMaxBad = type === 'SLOT' && p.min != null && p.max != null && p.min > p.max;
  const ownAsset = assetKey(doc, ownerId) ?? owner;
  const ownKeys = [ownAsset, owner];
  const valueEntry = type === 'INSTANCE_SWAP' && typeof p.default === 'string' && p.default ? componentEntries(doc).find((e) => e.key === assetKey(doc, p.default as string)) : undefined;
  const canCreate = !nameError && (type !== 'INSTANCE_SWAP' || !!valueEntry);
  const create = () => {
    if (!canCreate) return;
    // Figma: a maximum below the minimum is dropped on Create, the minimum is kept
    const extra: Partial<ComponentProp> = { ...draft, max: minMaxBad ? undefined : draft.max };
    delete extra.id;
    st.edit((d) => addProp(d, owner, type, nm, draft.default, extra));
    finish();
  };
  const width = 304;
  const left = Math.max(8, state.x - width);
  const top = Math.max(8, Math.min(state.y, window.innerHeight - (type === 'SLOT' ? 600 : 320)));
  const row = 'grid grid-cols-[1fr_136px] items-center gap-2 px-4 text-[11.5px] text-[#b3b3b3]';
  const preferred = p.preferred ?? [];
  const valueBtn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <div className="fixed inset-0 z-[70]" onPointerDown={finish} />
      <div data-cmp-dialog role="dialog" aria-label={state.mode === 'create' ? 'Create property' : `Edit ${TYPE_WORD[type]} property`} className="fixed z-[71] flex max-h-[calc(100vh-16px)] flex-col overflow-hidden rounded-xl bg-[#2C2C2C] text-white shadow-2xl ring-1 ring-black/50" style={{ left, top, width }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex h-10 shrink-0 items-center border-b border-[#3a3a3a] pl-4 pr-2">
          <span className="text-[12px] font-semibold">{state.mode === 'create' ? 'Create property' : `Edit ${TYPE_WORD[type]} property`}</span>
          <button className="ml-auto grid size-7 place-items-center rounded-md hover:bg-[#3a3a3a]" aria-label="Close" onClick={finish}>
            <X size={14} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto py-2">
          {type === 'SLOT' ? (
            <div className="flex flex-col gap-1.5 px-4 pb-2 text-[11.5px] text-[#b3b3b3]">
              <span className="font-medium text-white">Name</span>
              <Field value={p.name} autoSelect invalid={!!nameError && nameLive !== p.name ? true : !!nameError} title={nameError || undefined} onLive={setNameLive} onCommit={(v) => !nameErrorFor(v) && set({ name: v.trim() })} />
              <span className="mt-1 font-medium text-white">Description</span>
              <textarea
                className="h-[88px] resize-none rounded-[5px] border border-transparent p-2 text-[11.5px] text-white outline-none hover:border-[#4a4a4a] focus:!border-[#0D99FF]"
                style={{ background: C.field }}
                placeholder="How to use this slot"
                defaultValue={p.description ?? ''}
                onKeyDown={(e) => e.stopPropagation()}
                onBlur={(e) => e.target.value !== (p.description ?? '') && set({ description: e.target.value || undefined })}
              />
            </div>
          ) : (
            <>
              <div className={`${row} h-9`}>
                <span>Name</span>
                <Field value={p.name} autoSelect invalid={!!nameError} title={nameError || undefined} onLive={setNameLive} onCommit={(v) => !nameErrorFor(v) && set({ name: v.trim() })} />
              </div>
              <div className={`${row} h-9`}>
                <span>Value</span>
                {type === 'BOOLEAN' ? (
                  <span className="flex items-center gap-2 text-white">
                    <Switch on={p.default === true} label="Value" onChange={(v) => set({ default: v })} />
                    {p.default === true ? 'True' : 'False'}
                  </span>
                ) : type === 'TEXT' ? (
                  <Field value={String(p.default ?? '')} onCommit={(v) => set({ default: v })} />
                ) : (
                  <button
                    ref={valueBtn}
                    className="flex h-7 min-w-0 items-center gap-1.5 rounded-[5px] border border-[#444] px-2 text-left text-[11.5px] text-white hover:bg-[#383838]"
                    aria-haspopup="dialog"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setChooser({ kind: 'value', x: r.right, y: r.bottom + 48 });
                    }}
                  >
                    <Diamond size={11} className="shrink-0 text-[#b3b3b3]" />
                    <span className="min-w-0 flex-1 truncate">{valueEntry?.name ?? 'Pick instance'}</span>
                    <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
                  </button>
                )}
              </div>
            </>
          )}
          {type === 'SLOT' && (
            <div className="border-t border-[#3a3a3a] px-4 pt-2">
              <div className="flex h-8 items-center text-[11.5px] font-medium text-white">Settings</div>
              <div className="grid grid-cols-[1fr_auto] items-center gap-y-1.5 text-[11.5px] text-[#b3b3b3]">
                <span>Minimum layers</span>
                <NumberBox label="Minimum layers" value={p.min} onChange={(v) => set({ min: v })} />
                <span>Maximum layers</span>
                <NumberBox label="Maximum layers" value={p.max} invalid={minMaxBad} tip="Minimum can't exceed maximum." onChange={(v) => set({ max: v })} />
              </div>
              <div className="mt-1.5">
                <Checkbox checked={!!p.preferredOnly} onChange={(v) => set({ preferredOnly: v || undefined })}>
                  Only allow preferred instances
                </Checkbox>
                <Checkbox checked={!!p.defaultEmpty} onChange={(v) => set({ defaultEmpty: v || undefined })}>
                  By default, display empty slot
                </Checkbox>
                <Checkbox checked={false} disabled onChange={() => {}} hint="Applies when the slot's parent uses auto layout and the slot fills it">
                  By default, fill items on slot's counter axis
                </Checkbox>
              </div>
            </div>
          )}
          {(type === 'INSTANCE_SWAP' || type === 'SLOT') && (
            <div className="mt-2 border-t border-[#3a3a3a]">
              <div className="flex h-10 items-center gap-2 pl-4 pr-2 text-[11.5px] text-[#b3b3b3]">
                <span>Preferred instances</span>
                <a className="text-[#0D99FF] hover:underline" href="https://help.figma.com/hc/en-us/articles/5579474826519" target="_blank" rel="noreferrer">
                  Learn more
                </a>
                <span className="ml-auto flex items-center">
                  {preferred.length > 0 && <ViewToggle />}
                  <IconBtn
                    title="Add preferred instances"
                    active={chooser?.kind === 'preferred'}
                    onClick={() => {
                      const r = (document.activeElement as HTMLElement | null)?.getBoundingClientRect();
                      setChooser({ kind: 'preferred', x: (r?.right ?? left + width) + 248, y: (r?.top ?? top) + 40 });
                    }}
                  >
                    <Plus size={13} />
                  </IconBtn>
                </span>
              </div>
              <PreferredList doc={doc} ids={preferred} onRemove={(k) => set({ preferred: preferred.filter((x) => x !== k) })} />
            </div>
          )}
        </div>
        {state.mode === 'create' && (
          <div className="flex shrink-0 justify-end border-t border-[#3a3a3a] px-4 py-3">
            <button className="h-7 rounded-[5px] bg-[#0D99FF] px-3 text-[11.5px] font-medium text-white disabled:bg-[#3a3a3a] disabled:text-[#7a7a7a]" disabled={!canCreate} onClick={create}>
              Create property
            </button>
          </div>
        )}
      </div>
      {chooser?.kind === 'value' && (
        <ComponentChooser
          doc={doc}
          title="Choose instance"
          anchor={{ x: chooser.x, y: chooser.y }}
          close={() => (setChooser(null), valueBtn.current?.focus())}
          exclude={ownKeys}
          current={valueEntry?.key}
          preferred={preferred}
          onPick={(e) => {
            set({ default: e.target });
            setChooser(null);
            valueBtn.current?.focus();
          }}
        />
      )}
      {chooser?.kind === 'preferred' && (
        <ComponentChooser
          doc={doc}
          title="Select instances"
          anchor={{ x: Math.min(window.innerWidth - 8, chooser.x), y: chooser.y }}
          close={() => setChooser(null)}
          exclude={ownKeys}
          multi={new Set(preferred)}
          onToggle={(e, on) => set({ preferred: on ? [...preferred, e.key] : preferred.filter((x) => x !== e.key) })}
          onAll={(list, on) => set({ preferred: on ? [...new Set([...preferred, ...list.map((e) => e.key)])] : preferred.filter((x) => !list.some((e) => e.key === x)) })}
        />
      )}
    </>
  );
  function nameErrorFor(v: string) {
    const t = v.trim();
    return !t || others.includes(t) || variantNames.includes(t);
  }
}

function ViewToggle() {
  const v = useView();
  return (
    <IconBtn title={v.grid ? 'List view' : 'Grid view'} onClick={() => v.set({ grid: !v.grid })}>
      {v.grid ? <List size={13} /> : <LayoutGrid size={13} />}
    </IconBtn>
  );
}

/* ---------- Properties on a main component or set ---------- */

function valueLabel(doc: BoardDoc, p: ComponentProp): string {
  if (p.type === 'BOOLEAN') return p.default === true ? 'True' : 'False';
  if (p.type === 'TEXT') return String(p.default ?? '');
  if (p.type === 'INSTANCE_SWAP') {
    const k = assetKey(doc, typeof p.default === 'string' ? p.default : undefined);
    return k ? (doc.nodes[k]?.name ?? '') : '';
  }
  return '';
}

/** One variant property of a set: "Property 1 · On, Off"; click the name to rename it. */
function VariantRow({ name, values, onRename }: { name: string; values: string[]; onRename: (t: string) => void }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex h-7 items-center gap-1.5 rounded-[5px] px-1.5 text-[11px] text-[#e6e6e6]" style={{ background: C.field }}>
      <Diamond size={11} className="shrink-0 text-[#b3b3b3]" />
      {editing ? (
        <input
          autoFocus
          defaultValue={name}
          className="h-5 w-24 rounded border border-[#0D99FF] bg-[#2c2c2c] px-1 text-[11px] text-white outline-none"
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') setEditing(false);
          }}
          onBlur={(e) => {
            onRename(e.currentTarget.value);
            setEditing(false);
          }}
        />
      ) : (
        <button className="truncate text-left" title="Rename property" onClick={() => setEditing(true)}>
          {name}
        </button>
      )}
      <span className="min-w-0 flex-1 truncate text-[#8c8c8c]">· {values.join(', ')}</span>
    </div>
  );
}

/** Figma's Properties list on a main component or set: variant properties, then Boolean / Text / Instance swap /
 *  Slot, each a pill (click the name to rename) with Edit property and Remove on hover and the unused warning. */
export function PropsSection({ ctx, ownerId }: { ctx: EditorCtx; ownerId: string }) {
  const st = ctx.store;
  const doc = st.doc;
  const owner = doc.nodes[ownerId];
  const [menu, setMenu] = useState<DOMRect | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const props = owner?.props ?? [];
  const isSet = owner?.type === 'COMPONENT_SET';
  const variantProps_ = isSet ? Object.entries(setProperties(doc, ownerId)) : [];
  const used = usedProps(doc, ownerId);
  const addBtn = useRef<HTMLButtonElement>(null);
  const open = (type: PType) => {
    const r = addBtn.current?.getBoundingClientRect();
    setDialog({ mode: 'create', type, x: panelLeft(addBtn.current), y: (r?.top ?? 120) - 16, back: addBtn.current });
  };
  return (
    <div className="mt-2 flex flex-col gap-1">
      <div className="relative flex items-center justify-between text-[11px] text-[#e6e6e6]">
        <span className="font-medium">Properties</span>
        <button
          ref={addBtn}
          type="button"
          title="Add property"
          aria-label="Create property"
          aria-haspopup="menu"
          aria-expanded={!!menu || dialog?.mode === 'create'}
          className="grid h-7 min-w-7 place-items-center rounded-[5px] px-1 text-[#e6e6e6] hover:bg-[#3a3a3a]"
          style={menu || dialog?.mode === 'create' ? { background: '#0D99FF33', color: '#0D99FF' } : undefined}
          onClick={(e) => setMenu(menu ? null : e.currentTarget.getBoundingClientRect())}
        >
          <Plus size={14} />
        </button>
        {menu && (
          <MenuShell close={() => setMenu(null)} className="fixed w-[180px]" style={{ left: menu.right - 180, top: menu.bottom + 4 }}>
            <div className="px-3 pb-1 pt-0.5 text-[11px] text-[#8c8c8c]">Create property</div>
            {(
              [
                ['VARIANT', 'Variant'],
                ['TEXT', 'Text'],
                ['BOOLEAN', 'Boolean'],
                ['INSTANCE_SWAP', 'Instance swap'],
                ['SLOT', 'Slot'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                role="menuitem"
                autoFocus={k === 'VARIANT'}
                className="flex h-7 w-full items-center gap-2 px-3 text-left text-white outline-none hover:bg-[#0D99FF] focus:bg-[#0D99FF]"
                onKeyDown={(e) => {
                  e.stopPropagation();
                  const sib = e.key === 'ArrowDown' ? e.currentTarget.nextElementSibling : e.key === 'ArrowUp' ? e.currentTarget.previousElementSibling : null;
                  if (sib instanceof HTMLButtonElement) (e.preventDefault(), sib.focus());
                }}
                onClick={() => {
                  setMenu(null);
                  if (k === 'VARIANT') {
                    if (isSet) st.edit((d) => addVariantProperty(d, ownerId));
                    else runAction(ctx, 'cmp.addVariant');
                  } else open(k);
                }}
              >
                {PROP_ICON[k]({ size: 12 })}
                {label}
              </button>
            ))}
          </MenuShell>
        )}
      </div>
      {variantProps_.map(([k, vals]) => (
        <VariantRow key={k} name={k} values={vals} onRename={(t) => st.edit((d) => renameVariantProperty(d, ownerId, k, t))} />
      ))}
      {props.map((p) => {
        const unused = !used.has(p.id);
        const val = valueLabel(doc, p);
        const editing = dialog?.mode === 'edit' && dialog.propId === p.id;
        return (
          <div key={p.id} className="group flex h-7 items-center gap-0.5 text-[11px] text-[#e6e6e6]" data-prop-row={p.name}>
            <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-[5px] px-1.5" style={{ background: C.field }} title={`${p.name}${val ? ` · ${val}` : ''}`}>
              {PROP_ICON[p.type]({ size: 12, className: 'shrink-0 text-[#b3b3b3]' })}
              {renaming === p.id ? (
                <input
                  autoFocus
                  defaultValue={p.name}
                  aria-label="Property name"
                  className="h-5 min-w-0 flex-1 rounded border border-[#0D99FF] bg-[#2c2c2c] px-1 text-[11px] text-white outline-none"
                  onFocus={(e) => e.currentTarget.select()}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') setRenaming(null);
                  }}
                  onBlur={(e) => {
                    const v = e.currentTarget.value.trim();
                    const taken = props.some((x) => x.id !== p.id && x.name === v) || variantProps_.some(([k]) => k === v);
                    if (v && v !== p.name && !taken) st.edit((d) => updateProp(d, ownerId, p.id, { name: v }));
                    setRenaming(null);
                  }}
                />
              ) : (
                <button className="min-w-0 truncate text-left" title="Rename property" onClick={() => setRenaming(p.id)}>
                  {p.name}
                </button>
              )}
              {renaming !== p.id && val && <span className="min-w-0 flex-1 truncate text-[#8c8c8c]">· {val}</span>}
            </div>
            {/* Figma: the pill gives way to Edit property / Remove on hover; the warning column is always kept */}
            <span className={`items-center ${editing ? 'flex' : 'hidden group-focus-within:flex group-hover:flex'}`}>
              <IconBtn
                title="Edit property"
                active={editing}
                onClick={() => {
                  const el = document.activeElement as HTMLElement | null;
                  const r = el?.getBoundingClientRect();
                  setDialog({ mode: 'edit', type: p.type, propId: p.id, x: panelLeft(el), y: (r?.top ?? 160) - 16, back: el });
                }}
              >
                <SlidersHorizontal size={12} />
              </IconBtn>
              <IconBtn title="Remove property" onClick={() => st.edit((d) => removeProp(d, ownerId, p.id))}>
                <Minus size={13} />
              </IconBtn>
            </span>
            {unused ? (
              <span className="grid size-6 shrink-0 place-items-center text-[#b3b3b3]" title="Not used within component" aria-label="Not used within component" tabIndex={0} role="img">
                <CircleAlert size={13} />
              </span>
            ) : (
              <span className="size-6 shrink-0" />
            )}
          </div>
        );
      })}
      {!props.length && !variantProps_.length && <div className="text-[11px] text-[#8c8c8c]">No properties yet. Add one with +.</div>}
      {dialog && <PropDialog ctx={ctx} ownerId={ownerId} state={dialog} close={() => setDialog(null)} />}
    </div>
  );
}

/* ---------- an instance's properties ---------- */

/** The value field of a variant (Current variant on a variant component): the first gets focus after Add variant. */
export function VariantValueField({ value, onCommit, first }: { value: string; onCommit: (v: string) => void; first?: boolean }) {
  return <Field value={value} onCommit={onCommit} data={first ? 'data-variant-value' : undefined} />;
}

/** Bound Boolean / Text / Instance swap / Slot rows of an instance, as Figma lists them under the variant
 *  properties: unused ones are left out; each has its variable button, and Reset property once overridden. */
export function InstanceProps({ ctx, instance, mainId }: { ctx: EditorCtx; instance: BNode; mainId: string }) {
  const st = ctx.store;
  const doc = st.doc;
  const owner = propOwnerOf(doc, mainId);
  const defs = owner ? (doc.nodes[owner]?.props ?? []) : [];
  const used = owner ? usedProps(doc, owner) : new Set<string>();
  const [varPick, setVarPick] = useState<null | { p: ComponentProp; x: number; y: number }>(null);
  const [swap, setSwap] = useState<null | { p: ComponentProp; x: number; y: number; slot?: string }>(null);
  const slots = slotsOfInstance(doc, instance.id);
  const list = defs.filter((p) => used.has(p.id));
  if (!list.length) return null;
  const setValue = (p: ComponentProp, v: PropValue) =>
    st.edit((d) => {
      const m = d.mut(instance.id);
      m.propValues = { ...(m.propValues ?? {}), [p.id]: v };
      // choosing a value by hand detaches the variable, like Figma
      if (m.varProps?.[p.id]) {
        const vp = { ...m.varProps };
        delete vp[p.id];
        m.varProps = Object.keys(vp).length ? vp : undefined;
      }
    });
  const reset = (p: ComponentProp) =>
    st.edit((d) => {
      const m = d.mut(instance.id);
      if (m.propValues && p.id in m.propValues) {
        const pv = { ...m.propValues };
        delete pv[p.id];
        m.propValues = Object.keys(pv).length ? pv : undefined;
      }
      if (m.varProps?.[p.id]) {
        const vp = { ...m.varProps };
        delete vp[p.id];
        m.varProps = Object.keys(vp).length ? vp : undefined;
      }
      if (p.type === 'SLOT') for (const s of slotsOfInstance(d.doc, instance.id).filter((s) => s.prop.id === p.id)) ownSlotContent(d.doc, s.layer).forEach((c) => d.remove(c));
    });
  const anchor = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: panelLeft(el), y: r.top };
  };
  return (
    <div className="mt-2 flex flex-col gap-1.5">
      {list.map((p) => {
        const value = instance.propValues?.[p.id] ?? p.default;
        const bound = instance.varProps?.[p.id];
        const variable = bound ? doc.variables?.vars.find((v) => v.id === bound) : undefined;
        const slotLayers = p.type === 'SLOT' ? slots.filter((s) => s.prop.id === p.id) : [];
        const own = slotLayers.flatMap((s) => ownSlotContent(doc, s.layer));
        const overridden = p.type === 'SLOT' ? own.length > 0 : (instance.propValues != null && p.id in instance.propValues && instance.propValues[p.id] !== p.default) || !!variable;
        let control: ReactNode;
        if (variable) {
          control = (
            <div className="flex h-7 items-center gap-1 rounded-[5px] bg-[#2F3B4E] px-1.5 text-[11px] text-[#9cc9f5]" title={`Follows ${variable.name}`}>
              <Hexagon size={11} className="shrink-0" />
              <span className="min-w-0 flex-1 truncate">{variable.name}</span>
              <button className="grid size-4 shrink-0 place-items-center rounded text-[#b3b3b3] hover:text-white" title="Detach variable" onClick={() => reset(p)}>
                <Unlink size={10} />
              </button>
            </div>
          );
        } else if (p.type === 'BOOLEAN') {
          control = (
            <div className="flex h-7 items-center">
              <Switch on={value === true} label={p.name} onChange={(v) => setValue(p, v)} />
            </div>
          );
        } else if (p.type === 'TEXT') {
          control = <Field multiline value={typeof value === 'string' ? value : ''} onCommit={(v) => setValue(p, v)} />;
        } else if (p.type === 'INSTANCE_SWAP') {
          const k = assetKey(doc, typeof value === 'string' ? value : undefined);
          control = (
            <button className="flex h-7 min-w-0 items-center gap-1 rounded-[5px] px-2 text-left text-[11px] text-white hover:bg-[#383838]" style={{ background: C.field }} aria-haspopup="dialog" onClick={(e) => setSwap({ p, ...anchor(e.currentTarget) })}>
              <Diamond size={11} className="shrink-0 text-[#b3b3b3]" />
              <span className="min-w-0 flex-1 truncate">{k ? doc.nodes[k]?.name : 'Choose…'}</span>
              <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
            </button>
          );
        } else {
          const full = p.max != null && own.length >= p.max;
          const short = p.min != null && own.length > 0 && own.length < p.min;
          control = (
            <div className="flex min-w-0 items-center gap-1">
              <span className="min-w-0 flex-1 truncate text-[11px] text-[#b3b3b3]" title={p.description || undefined}>
                {own.length ? `${own.length} ${own.length === 1 ? 'item' : 'items'}` : p.defaultEmpty ? 'Empty' : 'Default'}
              </span>
              {short && (
                <span className="text-[#F5A623]" title={`Needs at least ${p.min}`}>
                  <CircleAlert size={12} />
                </span>
              )}
              <IconBtn title={full ? `Maximum ${p.max} reached` : 'Add to slot'} disabled={full || !slotLayers.length} onClick={() => setSwap({ p, ...anchor(document.activeElement ?? document.body), slot: slotLayers[0]?.layer })}>
                <Plus size={13} />
              </IconBtn>
            </div>
          );
        }
        return (
          <div key={p.id} className="group grid grid-cols-[84px_1fr_24px] items-center gap-1.5 text-[11px]" data-instance-prop={p.name}>
            <span className={`truncate ${overridden ? 'text-white' : 'text-[#b3b3b3]'}`} title={overridden ? `${p.name} (overridden)` : p.name}>
              {p.name}
            </span>
            {control}
            <span className="flex items-center">
              {overridden ? (
                <IconBtn title="Reset property" className="!min-w-6 !px-0" onClick={() => reset(p)}>
                  <RotateCcw size={11} />
                </IconBtn>
              ) : p.type === 'BOOLEAN' || p.type === 'TEXT' ? (
                <span className="opacity-0 focus-within:opacity-100 group-hover:opacity-100">
                  <IconBtn title="Apply variable" className="!min-w-6 !px-0" onClick={() => setVarPick({ p, x: window.innerWidth - 270, y: (window.event as MouseEvent | undefined)?.clientY ?? 200 })}>
                    <Hexagon size={11} />
                  </IconBtn>
                </span>
              ) : null}
            </span>
          </div>
        );
      })}
      {varPick && (
        <VariablePicker
          ctx={ctx}
          anchor={{ x: varPick.x, y: varPick.y }}
          close={() => setVarPick(null)}
          title={`Apply variable · ${varPick.p.name}`}
          fit={(v) => (varPick.p.type === 'BOOLEAN' ? v.type === 'BOOLEAN' : v.type === 'STRING')}
          current={instance.varProps?.[varPick.p.id]}
          nodeId={instance.id}
          onPick={(v) => {
            st.edit((d) => {
              const m = d.mut(instance.id);
              m.varProps = { ...(m.varProps ?? {}), [varPick.p.id]: v.id };
            });
            setVarPick(null);
          }}
        />
      )}
      {swap && (
        <ComponentChooser
          doc={doc}
          title={swap.p.type === 'SLOT' ? 'Add to slot' : 'Swap instance'}
          anchor={{ x: swap.x, y: swap.y }}
          close={() => setSwap(null)}
          exclude={[assetKey(doc, mainId) ?? mainId, ...(swap.p.type === 'SLOT' && swap.p.preferredOnly ? componentEntries(doc).filter((e) => !(swap.p.preferred ?? []).includes(e.key)).map((e) => e.key) : [])]}
          current={swap.p.type === 'INSTANCE_SWAP' ? assetKey(doc, String(instance.propValues?.[swap.p.id] ?? swap.p.default)) : undefined}
          preferred={swap.p.preferred}
          onPick={(e) => {
            if (swap.p.type === 'SLOT' && swap.slot) {
              const layer = swap.slot;
              const id = st.edit((d) => addToSlot(d, layer, e.target));
              void id;
            } else setValue(swap.p, e.target);
            setSwap(null);
          }}
        />
      )}
    </div>
  );
}

