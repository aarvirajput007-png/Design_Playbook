import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Circle, Grid2x2Plus, Hand, Hash, Image as ImageIcon, Maximize2, MessageCircle, Minus, MousePointer2, PenTool, Pencil, Pipette, RotateCcw, Scaling, Search, Slice, Square, SquareDashed, Star, Triangle, Type, X } from 'lucide-react';
import { ACTIONS, keyLabel, runAction, type Action, type EditorCtx } from './actions';
import { Draft, absBox, absPos, childrenOf, normalize } from './doc';
import { NodeView } from './render';
import { isFrameish, type BoardDoc, type Tool } from './types';

/* ---------- bottom toolbar (Figma UI3) ---------- */

type Item = { tool: Tool | 'IMAGE'; action: string; label: string; icon: ReactNode };
const GROUPS: Item[][] = [
  [
    { tool: 'MOVE', action: 'tool.move', label: 'Move', icon: <MousePointer2 size={17} /> },
    { tool: 'HAND', action: 'tool.hand', label: 'Hand tool', icon: <Hand size={17} /> },
    { tool: 'SCALE', action: 'tool.scale', label: 'Scale', icon: <Scaling size={17} /> },
  ],
  [
    { tool: 'FRAME', action: 'tool.frame', label: 'Frame', icon: <Hash size={17} /> },
    { tool: 'SECTION', action: 'tool.section', label: 'Section', icon: <SquareDashed size={17} /> },
    { tool: 'SLICE', action: 'tool.slice', label: 'Slice', icon: <Slice size={17} /> },
  ],
  [
    { tool: 'RECTANGLE', action: 'tool.rect', label: 'Rectangle', icon: <Square size={17} /> },
    { tool: 'LINE', action: 'tool.line', label: 'Line', icon: <Minus size={17} /> },
    { tool: 'ARROW', action: 'tool.arrow', label: 'Arrow', icon: <ArrowUpRight size={17} /> },
    { tool: 'ELLIPSE', action: 'tool.ellipse', label: 'Ellipse', icon: <Circle size={17} /> },
    { tool: 'POLYGON', action: 'tool.polygon', label: 'Polygon', icon: <Triangle size={17} /> },
    { tool: 'STAR', action: 'tool.star', label: 'Star', icon: <Star size={17} /> },
    { tool: 'IMAGE', action: 'tool.image', label: 'Image/video…', icon: <ImageIcon size={17} /> },
  ],
  [
    { tool: 'PEN', action: 'tool.pen', label: 'Pen', icon: <PenTool size={17} /> },
    { tool: 'PENCIL', action: 'tool.pencil', label: 'Pencil', icon: <Pencil size={17} /> },
    { tool: 'EYEDROPPER', action: 'tool.eyedropper', label: 'Pick colour', icon: <Pipette size={17} /> },
  ],
  [{ tool: 'TEXT', action: 'tool.text', label: 'Text', icon: <Type size={17} /> }],
  [{ tool: 'COMMENT', action: 'tool.comment', label: 'Comment', icon: <MessageCircle size={17} /> }],
];

export function Toolbar({ ctx }: { ctx: EditorCtx }) {
  const tool = ctx.store.tool;
  const [last, setLast] = useState<Record<number, number>>({});
  // the open tool menu and the chevron it opened from; drawn on the page, above the toolbar, because the
  // toolbar scrolls sideways and is transformed, which would clip anything inside it
  const [menu, setMenu] = useState<{ gi: number; x: number; y: number } | null>(null);
  const open = menu?.gi ?? null;
  const setOpen = (gi: number | null, el?: HTMLElement) => {
    if (gi === null || !el) return setMenu(null);
    const r = el.parentElement!.getBoundingClientRect();
    setMenu({ gi, x: r.left, y: r.top });
  };
  useEffect(() => {
    if (!menu) return;
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setMenu(null);
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [menu]);
  return (
    <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-[13px] bg-[#2C2C2C] p-1.5 shadow-[0_6px_24px_rgba(0,0,0,.35)] ring-1 ring-black/30 [scrollbar-width:none]" onPointerDown={(e) => e.stopPropagation()}>
      {GROUPS.map((g, gi) => {
        const activeIdx = g.findIndex((i) => i.tool === tool);
        const shown = g[activeIdx >= 0 ? activeIdx : (last[gi] ?? 0)];
        const active = activeIdx >= 0;
        return (
          <div key={gi} className="relative flex items-center">
            <button
              className="grid h-9 w-9 place-items-center rounded-lg text-white transition-colors"
              style={{ background: active ? '#0D99FF' : undefined }}
              title={`${shown.label}${tip(shown.action)}`}
              onClick={() => runAction(ctx, shown.action)}
              onMouseEnter={(e) => !active && (e.currentTarget.style.background = '#3a3a3a')}
              onMouseLeave={(e) => !active && (e.currentTarget.style.background = '')}
            >
              {shown.icon}
            </button>
            {g.length > 1 && (
              <button className="grid h-9 w-4 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={(e) => setOpen(open === gi ? null : gi, e.currentTarget)} aria-label={`More ${shown.label} tools`} aria-expanded={open === gi}>
                <ChevronDown size={11} />
              </button>
            )}
            {open === gi &&
              menu &&
              createPortal(
              <>
                <div className="fixed inset-0 z-[90]" onPointerDown={() => setOpen(null)} />
                <div data-tool-menu role="menu" className="fixed z-[91] w-[210px] rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40" style={{ left: Math.max(8, Math.min(menu.x, window.innerWidth - 218)), bottom: window.innerHeight - menu.y + 8 }}>
                  {g.map((it, i) => (
                    <button
                      key={it.action}
                      className="flex h-8 w-full items-center gap-2.5 px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
                      onClick={() => {
                        setOpen(null);
                        setLast((l) => ({ ...l, [gi]: i }));
                        runAction(ctx, it.action);
                      }}
                    >
                      {it.icon}
                      {it.label}
                      <span className="ml-auto text-[11px] text-[#9a9a9a]">{keys(it.action)}</span>
                    </button>
                  ))}
                </div>
              </>,
              document.body,
            )}
            {gi < GROUPS.length - 1 && gi !== 0 && <span className="mx-0.5 h-5 w-px bg-transparent" />}
          </div>
        );
      })}
      <span className="mx-1 h-6 w-px bg-[#444]" />
      <button className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-[#3a3a3a]" title={`Actions${tip('view.quick')}`} onClick={() => runAction(ctx, 'view.quick')}>
        <Grid2x2Plus size={17} />
      </button>
    </div>
  );
}

const keys = (id: string) => {
  const a = ACTIONS.find((x) => x.id === id);
  return a?.keys?.[0] ? keyLabel(a.keys[0]) : '';
};
const tip = (id: string) => (keys(id) ? ` (${keys(id)})` : '');

/* ---------- context menu ---------- */

const MENU: (string | '-')[] = [
  'edit.copy',
  'edit.paste',
  'edit.pasteHere',
  'edit.pasteReplace',
  'edit.copyProps',
  'edit.pasteProps',
  'edit.copyFigma',
  '-',
  'arr.front',
  'arr.forward',
  'arr.backward',
  'arr.back',
  '-',
  'arr.group',
  'arr.ungroup',
  'arr.frame',
  'arr.section',
  '-',
  'lay.auto',
  'lay.remove',
  '-',
  'proto.flow',
  'proto.clear',
  '-',
  'cmp.create',
  'cmp.set',
  'cmp.instance',
  'cmp.variants',
  'cmp.main',
  'cmp.reset',
  'cmp.detach',
  '-',
  'tool.dark',
  'tool.breakpoints',
  'tool.code',
  'tool.critique',
  'lay.autoName',
  '-',
  'arr.flipH',
  'arr.flipV',
  '-',
  'lay.hide',
  'lay.lock',
  'lay.rename',
  'edit.duplicate',
  'edit.delete',
];

export function ContextMenu({ ctx, x, y, close, onPasteHere }: { ctx: EditorCtx; x: number; y: number; close: () => void; onPasteHere: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // x / y are viewport coordinates, so the menu works from the canvas and the layers panel alike
  const [pos, setPos] = useState({ x, y });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ x: Math.max(8, Math.min(x, window.innerWidth - r.width - 8)), y: Math.max(8, Math.min(y, window.innerHeight - r.height - 8)) });
  }, [x, y]);
  const items = MENU.filter((id, i, arr) => {
    if (id === '-') return i > 0 && arr[i - 1] !== '-';
    if (id === 'edit.pasteHere') return true;
    const a = ACTIONS.find((z) => z.id === id);
    return a && (!a.enabled || a.enabled(ctx));
  });
  // drop separators at the edges / doubled
  const clean = items.filter((id, i) => !(id === '-' && (i === 0 || i === items.length - 1 || items[i - 1] === '-')));
  return (
    <>
      <div className="fixed inset-0 z-40" onPointerDown={close} onContextMenu={(e) => (e.preventDefault(), close())} />
      <div ref={ref} className="fixed z-50 max-h-[calc(100vh-16px)] w-[240px] overflow-y-auto rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40" style={{ left: pos.x, top: pos.y }} onPointerDown={(e) => e.stopPropagation()}>
        {clean.map((id, i) =>
          id === '-' ? (
            <div key={i} className="my-1.5 h-px bg-[#383838]" />
          ) : id === 'edit.pasteHere' ? (
            <button
              key={id}
              className="flex h-7 w-full items-center px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
              onClick={() => {
                close();
                onPasteHere();
              }}
            >
              Paste here
            </button>
          ) : (
            <button
              key={id}
              className="flex h-7 w-full items-center px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
              onClick={() => {
                close();
                runAction(ctx, id);
              }}
            >
              {ACTIONS.find((a) => a.id === id)!.label}
              <span className="ml-auto pl-4 text-[11px] text-[#9a9a9a]">{keys(id)}</span>
            </button>
          ),
        )}
      </div>
    </>
  );
}

/* ---------- ⌘K actions ---------- */

export function QuickActions({ ctx, close }: { ctx: EditorCtx; close: () => void }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    return ACTIONS.filter((a) => !a.hidden && (!s || a.label.toLowerCase().includes(s) || a.group.toLowerCase().includes(s))).slice(0, 60);
  }, [q]);
  const run = (a: Action) => {
    close();
    setTimeout(() => runAction(ctx, a.id), 0);
  };
  return (
    <div className="absolute inset-0 z-50 flex justify-center bg-black/20 pt-[12vh]" onPointerDown={close}>
      <div className="h-fit w-[520px] overflow-hidden rounded-xl bg-[#1E1E1E] shadow-2xl ring-1 ring-black/40" onPointerDown={(e) => e.stopPropagation()}>
        <label className="flex h-12 items-center gap-2 border-b border-[#383838] px-4">
          <Search size={15} className="text-[#8c8c8c]" />
          <input
            autoFocus
            className="w-full bg-transparent text-[13px] text-white outline-none placeholder:text-[#8c8c8c]"
            placeholder="Search actions…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setI(0);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') close();
              if (e.key === 'ArrowDown') (e.preventDefault(), setI((x) => Math.min(list.length - 1, x + 1)));
              if (e.key === 'ArrowUp') (e.preventDefault(), setI((x) => Math.max(0, x - 1)));
              if (e.key === 'Enter' && list[i]) run(list[i]);
            }}
          />
        </label>
        <div className="max-h-[50vh] overflow-y-auto py-1.5">
          {list.map((a, k) => {
            const ok = !a.enabled || a.enabled(ctx);
            return (
              <button key={a.id} className="flex h-8 w-full items-center gap-3 px-4 text-left text-[12.5px]" style={{ background: k === i ? '#0D99FF' : undefined, color: ok ? '#fff' : '#777' }} onMouseEnter={() => setI(k)} onClick={() => ok && run(a)}>
                <span className="w-[86px] shrink-0 text-[11px] text-[#9a9a9a]" style={{ color: k === i ? '#e6f4ff' : undefined }}>
                  {a.group}
                </span>
                {a.label}
                <span className="ml-auto text-[11px] text-[#9a9a9a]" style={{ color: k === i ? '#e6f4ff' : undefined }}>
                  {a.keys?.[0] ? keyLabel(a.keys[0]) : ''}
                </span>
              </button>
            );
          })}
          {!list.length && <div className="px-4 py-3 text-[12px] text-[#8c8c8c]">No matching actions</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------- keyboard shortcuts sheet ---------- */

const EXTRA: { group: string; label: string; keys: string }[] = [
  { group: 'Selection', label: 'Deep select (click through groups)', keys: '⌘ + click' },
  { group: 'Selection', label: 'Add / remove from selection', keys: '⇧ + click' },
  { group: 'Selection', label: 'Enter a group / edit text', keys: 'Double-click' },
  { group: 'Selection', label: 'Select parent / deselect', keys: 'Esc' },
  { group: 'Edit', label: 'Duplicate while dragging', keys: '⌥ + drag' },
  { group: 'Edit', label: 'Edit text', keys: '↵' },
  { group: 'Arrange', label: 'Nudge 1px / 10px', keys: '← ↑ → ↓ / ⇧ + arrows' },
  { group: 'Arrange', label: 'Reorder inside auto layout', keys: 'Arrows' },
  { group: 'Arrange', label: 'Resize from center', keys: '⌥ + drag handle' },
  { group: 'Arrange', label: 'Keep proportions', keys: '⇧ + drag handle' },
  { group: 'Arrange', label: 'Rotate (snap 15°)', keys: 'Drag outside a corner, ⇧' },
  { group: 'Arrange', label: 'Ignore snapping while moving', keys: '⌘ + drag' },
  { group: 'View', label: 'Measure distance', keys: '⌥ + hover' },
  { group: 'View', label: 'Measure padding inside the selection', keys: '⌥ + hover a child' },
  { group: 'Layout', label: 'Change padding / gap on the canvas', keys: 'Drag the handle' },
  { group: 'Layout', label: 'Padding on both sides', keys: '⌥ + drag handle' },
  { group: 'Layout', label: 'Padding on all sides', keys: '⌥⇧ + drag handle' },
  { group: 'Layout', label: 'Type a padding / gap value', keys: 'Click the handle' },
  { group: 'View', label: 'Pan', keys: 'Space + drag / scroll' },
  { group: 'Zoom', label: 'Zoom', keys: '⌘ + scroll / pinch' },
  { group: 'Shape', label: 'Opacity 10% … 100%', keys: '1 … 0' },
  { group: 'Shape', label: 'Opacity, exact', keys: 'Type two digits (e.g. 5 5)' },
];

export function ShortcutsPanel({ close }: { close: () => void }) {
  const groups = ['Tools', 'Edit', 'Selection', 'Arrange', 'Layout', 'Components', 'Text', 'Zoom', 'View', 'Shape'] as const;
  return (
    <div className="absolute inset-x-0 bottom-0 z-50 h-[46%] min-h-[300px] border-t border-[#444] bg-[#1E1E1E] text-white shadow-2xl" onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex h-11 items-center border-b border-[#383838] px-5">
        <span className="text-[13px] font-semibold">Keyboard shortcuts</span>
        <span className="ml-3 text-[11.5px] text-[#8c8c8c]">Same keys as Figma · ⌃⇧? toggles this panel</span>
        <button className="ml-auto grid size-7 place-items-center rounded-md hover:bg-[#383838]" onClick={close} aria-label="Close">
          <X size={15} />
        </button>
      </div>
      <div className="h-[calc(100%-44px)] overflow-y-auto px-5 py-4">
        <div className="columns-[260px] gap-8">
          {groups.map((g) => {
            const rows = [
              ...ACTIONS.filter((a) => a.group === g && a.keys?.length && !(a.hidden && g !== 'Shape' && g !== 'Selection')).map((a) => ({ label: a.label, keys: a.keys!.map(keyLabel).join('  ') })),
              ...EXTRA.filter((e) => e.group === g),
            ].filter((r) => !(g === 'Shape' && r.label.startsWith('Opacity ') && r.label.endsWith('%')));
            if (!rows.length) return null;
            return (
              <div key={g} className="mb-6 break-inside-avoid">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0D99FF]">{g}</div>
                {rows.map((r) => (
                  <div key={r.label} className="flex h-7 items-center border-b border-[#2a2a2a] text-[12px]">
                    <span className="text-[#e6e6e6]">{r.label}</span>
                    <span className="ml-auto pl-4 font-mono text-[11px] text-[#b3b3b3]">{r.keys}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { absBox };
