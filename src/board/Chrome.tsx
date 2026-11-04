import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Circle, Grid2x2Plus, Hand, Hash, Image as ImageIcon, Maximize2, MessageCircle, Minus, MousePointer2, PenTool, Pencil, Pipette, RotateCcw, Scaling, Search, Square, SquareDashed, Star, Triangle, Type, X } from 'lucide-react';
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
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-[13px] bg-[#2C2C2C] p-1.5 shadow-[0_6px_24px_rgba(0,0,0,.35)] ring-1 ring-black/30" onPointerDown={(e) => e.stopPropagation()}>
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
              <button className="grid h-9 w-4 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => setOpen(open === gi ? null : gi)} aria-label={`More ${shown.label} tools`}>
                <ChevronDown size={11} />
              </button>
            )}
            {open === gi && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setOpen(null)} />
                <div className="absolute bottom-12 left-0 z-40 w-[210px] rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40">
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
              </>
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

/* ---------- presentation ---------- */

export function Present({ doc, pageId, startId, close, windowed, onFull }: { doc: BoardDoc; pageId: string; startId?: string; close: () => void; windowed?: boolean; onFull?: () => void }) {
  const [history, setHistory] = useState<string[]>([]);
  // floating preview width: wider for landscape frames, resizable from the corner
  const [pw, setPw] = useState(() => {
    const f = startId ? doc.nodes[startId] : null;
    return f && f.w > f.h ? Math.min(760, Math.round(window.innerWidth * 0.45)) : 420;
  });
  const frames = useMemo(
    () =>
      childrenOf(doc, pageId)
        .flatMap((id) => (doc.nodes[id]?.type === 'SECTION' ? doc.nodes[id].children : [id]))
        .filter((id) => doc.nodes[id] && isFrameish(doc.nodes[id]) && doc.nodes[id].type !== 'COMPONENT_SET' && doc.nodes[id].visible)
        .sort((a, b) => absPos(doc, a).y - absPos(doc, b).y || absPos(doc, a).x - absPos(doc, b).x),
    [doc, pageId],
  );
  const [cur, setCur] = useState(startId && frames.includes(startId) ? startId : frames[0]);
  // "Set variable mode" interactions switch modes on the screen being presented
  const [modeOverride, setModeOverride] = useState<Record<string, string>>({});
  const shown = useMemo(() => {
    if (!cur || !Object.keys(modeOverride).length) return doc;
    const d = new Draft(doc);
    const f = d.mut(cur);
    f.modes = { ...(f.modes ?? {}), ...modeOverride };
    normalize(d);
    return d.doc;
  }, [doc, cur, modeOverride]);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    const key = (e: KeyboardEvent) => {
      const own = e.key === 'Escape' || e.key === 'ArrowRight' || e.key === 'ArrowLeft' || (e.code === 'Space' && e.shiftKey);
      if (windowed && !own) return; // the floating preview leaves the canvas shortcuts alone
      e.stopPropagation();
      if (windowed && e.code === 'Space' && e.shiftKey) {
        e.preventDefault();
        return close();
      }
      if (e.key === 'Escape') close();
      const i = frames.indexOf(cur);
      if (e.key === 'ArrowRight' || e.key === ' ') setCur(frames[Math.min(frames.length - 1, i + 1)]);
      if (e.key === 'ArrowLeft') setCur(frames[Math.max(0, i - 1)]);
    };
    window.addEventListener('resize', on);
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('resize', on);
      window.removeEventListener('keydown', key, true);
    };
  }, [cur, frames, close, windowed]);
  const n = cur ? doc.nodes[cur] : null;
  const k = n ? Math.min((size.w - 80) / n.w, (size.h - 120) / n.h, 1.5) : 1;
  const onClick = (e: React.MouseEvent) => {
    let el = e.target as HTMLElement | null;
    while (el && el.dataset) {
      const id = el.dataset.node;
      const lm = id ? doc.nodes[id]?.linkMode : undefined;
      if (lm) {
        setModeOverride((o) => ({ ...o, [lm.collection]: lm.mode }));
        return;
      }
      if (id && doc.nodes[id]?.link && frames.includes(doc.nodes[id].link!)) {
        setHistory((h) => [...h, cur]);
        setCur(doc.nodes[id].link!);
        return;
      }
      el = el.parentElement;
    }
  };
  const i = cur ? frames.indexOf(cur) : -1;
  if (windowed) {
    const [W, setW] = [pw, setPw];
    const kw = n ? Math.min((W - 24) / n.w, (size.h - 220) / n.h) : 1;
    const start = startId && frames.includes(startId) ? startId : frames[0];
    const btn = 'grid size-8 place-items-center rounded-md text-[#d9d9d9] hover:bg-[#3a3a3a] disabled:opacity-35';
    return (
      <div data-board-preview className="fixed right-[300px] top-16 z-[90] flex flex-col overflow-hidden rounded-xl border border-[#3a3a3a] bg-[#1e1e1e] text-white shadow-[0_20px_60px_rgba(0,0,0,.55)]" style={{ width: W }}>
        <span
          aria-hidden
          className="absolute bottom-0 left-0 z-10 size-4 cursor-nesw-resize"
          onPointerDown={(e) => {
            e.preventDefault();
            const x0 = e.clientX;
            const w0 = W;
            const mv = (ev: PointerEvent) => setW(Math.max(320, Math.min(window.innerWidth - 340, w0 + (x0 - ev.clientX))));
            const up = () => (window.removeEventListener('pointermove', mv), window.removeEventListener('pointerup', up));
            window.addEventListener('pointermove', mv);
            window.addEventListener('pointerup', up);
          }}
        />
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-[#333] px-2">
          <button className={btn} disabled={!history.length} onClick={() => (setCur(history[history.length - 1]), setHistory((h) => h.slice(0, -1)))} aria-label="Back" title="Back">
            <ChevronLeft size={16} />
          </button>
          <button className={btn} disabled={i < 0 || i >= frames.length - 1} onClick={() => (setHistory((h) => [...h, cur]), setCur(frames[i + 1]))} aria-label="Next frame" title="Next frame">
            <ChevronRight size={16} />
          </button>
          <button className={btn} onClick={() => (setCur(start), setHistory([]), setModeOverride({}))} aria-label="Restart" title="Restart (R)">
            <RotateCcw size={15} />
          </button>
          <span className="ml-1 min-w-0 flex-1 truncate text-[12px] text-[#bdbdbd]">{n?.name ?? 'No frames on this page'}</span>
          {onFull && (
            <button className={btn} onClick={onFull} aria-label="Open full preview" title="Full preview">
              <Maximize2 size={14} />
            </button>
          )}
          <button className={btn} onClick={close} aria-label="Close preview" title="Close (Shift+Space)">
            <X size={15} />
          </button>
        </div>
        <div className="grid place-items-center bg-black p-3" onClick={onClick}>
          {n ? (
            <div style={{ width: n.w * kw, height: n.h * kw, position: 'relative' }}>
              <div style={{ transform: `scale(${kw})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0, width: n.w, height: n.h }}>
                <NodeView id={n.id} doc={shown} root />
              </div>
            </div>
          ) : (
            <span className="py-16 text-[12px] text-[#8c8c8c]">Add a frame to preview it.</span>
          )}
        </div>
        <PresentHotspots doc={doc} />
      </div>
    );
  }
  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#1E1E1E] text-white">
      <div className="flex h-12 shrink-0 items-center gap-3 px-4 text-[12px]">
        <span className="font-medium">{n?.name ?? 'No frames on this page'}</span>
        <span className="text-[#8c8c8c]">{frames.length ? `${i + 1} / ${frames.length}` : ''}</span>
        <div className="ml-auto flex items-center gap-1">
          <button className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" onClick={() => setCur(frames[Math.max(0, i - 1)])} aria-label="Previous">
            <ChevronLeft size={16} />
          </button>
          <button className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" onClick={() => setCur(frames[Math.min(frames.length - 1, i + 1)])} aria-label="Next">
            <ChevronRight size={16} />
          </button>
          <button className="ml-2 h-8 rounded-md bg-[#383838] px-3 hover:bg-[#444]" onClick={close}>
            Close (Esc)
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center" onClick={onClick}>
        {n && (
          <div style={{ width: n.w * k, height: n.h * k, position: 'relative', boxShadow: '0 10px 40px rgba(0,0,0,.4)' }}>
            <div style={{ transform: `scale(${k})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0, width: n.w, height: n.h }}>
              <NodeView id={n.id} doc={shown} root />
            </div>
          </div>
        )}
      </div>
      <PresentHotspots doc={doc} />
    </div>
  );
}

function PresentHotspots({ doc }: { doc: BoardDoc }) {
  // links get a pointer cursor
  const css = Object.values(doc.nodes)
    .filter((n) => n.link || n.linkMode)
    .map((n) => `[data-node="${n.id}"]{cursor:pointer}`)
    .join('');
  return <style>{css}</style>;
}

export { absBox };
