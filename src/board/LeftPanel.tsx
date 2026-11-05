import { useEffect, useMemo, useRef, useState } from 'react';
import { TeamFaces } from './MadeBy';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Component,
  Diamond,
  Eye,
  EyeOff,
  Group,
  Hash,
  Image as ImageIcon,
  LayoutGrid,
  Lock,
  LockOpen,
  Minus,
  PenTool,
  Plus,
  Search,
  Square,
  SquareDashed,
  Star,
  Triangle,
  Type,
  Rows3,
  Columns3,
  CirclePlus,
  Hexagon,
  BookOpen,
  History,
  FileText,
  PanelLeft, Slice } from 'lucide-react';
import { keyLabel, runAction, type EditorCtx } from './actions';
import { PlaybookPanel } from './PlaybookPanel';
import { modeTags } from './VarPicker';
import { HistoryPanel } from './History';
import { absPos, ancestors, createInstance, displayName, docOrder, insideInstance, isAncestor, renameNode, reparent, setProps, uid } from './doc';
import { Thumb } from './render';
import { ViewSettings, componentEntries, useView, type CompEntry } from './ComponentProps';
import { C } from './ui';
import { isContainer, isFrameish, type BNode } from './types';

function LayerIcon({ n }: { n: BNode }) {
  const s = 12;
  const img = n.fills.some((f) => f.type === 'IMAGE' && f.visible);
  if (n.type === 'FRAME' && n.layout === 'V') return <Rows3 size={s} />;
  if (n.type === 'FRAME' && n.layout === 'H') return <Columns3 size={s} />;
  switch (n.type) {
    case 'FRAME':
      return <Hash size={s} />;
    case 'SECTION':
      return <SquareDashed size={s} />;
    case 'GROUP':
      return <Group size={s} />;
    case 'COMPONENT':
      return <Component size={s} />;
    case 'COMPONENT_SET':
      return <LayoutGrid size={s} />;
    case 'INSTANCE':
      return <Diamond size={s} />;
    case 'ELLIPSE':
      return <Circle size={s} />;
    case 'POLYGON':
      return <Triangle size={s} />;
    case 'STAR':
      return <Star size={s} />;
    case 'LINE':
      return <Minus size={s} />;
    case 'ARROW':
      return <ArrowUpRight size={s} />;
    case 'VECTOR':
      return <PenTool size={s} />;
    case 'TEXT':
      return <Type size={s} />;
    case 'SLICE':
      return <Slice size={s} />;
    default:
      return img ? <ImageIcon size={s} /> : <Square size={s} />;
  }
}

export function LeftPanel({ ctx, onBack, renaming, setRenaming }: { ctx: EditorCtx; onBack: () => void; renaming: string | null; setRenaming: (id: string | null) => void }) {
  const st = ctx.store;
  const tab = st.view.leftTab;
  const [pagesOpen, setPagesOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const rail: { id: 'layers' | 'assets' | 'playbook' | 'history' | 'system'; label: string; icon: React.ReactNode; key: string }[] = [
    { id: 'layers', label: 'File', icon: <FileText size={17} />, key: '⌥1' },
    { id: 'assets', label: 'Assets', icon: <CirclePlus size={17} />, key: '⌥2' },
    { id: 'system', label: 'Variables', icon: <Hexagon size={17} />, key: '⌥5' },
    { id: 'playbook', label: 'Playbook', icon: <BookOpen size={17} />, key: '⌥3' },
    { id: 'history', label: 'History', icon: <History size={17} />, key: '⌥4' },
  ];
  return (
    <div className="flex shrink-0 text-white" onPointerDown={(e) => e.stopPropagation()}>
      {/* UI3 navigation rail */}
      <nav className="flex w-[60px] shrink-0 flex-col items-center gap-1 border-r pt-2" style={{ background: '#1E1E1E', borderColor: C.line }}>
        <button className="mb-2 grid size-9 place-items-center rounded-lg text-[#b3b3b3] hover:bg-[#2c2c2c] hover:text-white" title="Back to files" onClick={onBack}>
          <ChevronLeft size={17} />
        </button>
        {collapsed && (
          <button className="mb-1 grid size-9 place-items-center rounded-lg bg-[#2F3B4E] text-[#7CC4FF] hover:bg-[#36465e]" title="Show pages and layers" aria-label="Show pages and layers" onClick={() => setCollapsed(false)}>
            <PanelLeft size={16} />
          </button>
        )}
        {rail.map((r) => (
          <button
            key={r.id}
            className="flex w-[52px] flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] text-[#b3b3b3] hover:text-white"
            title={`${r.label} (${r.key})`}
            onClick={() => {
              // Variables opens Figma's full Variables view rather than a panel
              if (r.id === 'system') return void window.dispatchEvent(new CustomEvent('board:variables'));
              if (collapsed) setCollapsed(false);
              st.setView({ leftTab: r.id });
            }}
          >
            <span className="grid h-8 w-10 place-items-center rounded-lg" style={{ background: tab === r.id && !collapsed ? '#2F3B4E' : undefined, color: tab === r.id && !collapsed ? '#7CC4FF' : undefined }}>
              {r.icon}
            </span>
            {r.label}
          </button>
        ))}
      </nav>
      {!collapsed && (
        <aside className="flex w-[240px] shrink-0 flex-col border-r" style={{ background: C.panel, borderColor: C.line }}>
          <div className="flex shrink-0 items-start gap-1 border-b px-3 pb-2.5 pt-3" style={{ borderColor: C.line }}>
            <FileName ctx={ctx} onBack={onBack} />
            <button className="grid size-7 shrink-0 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="Collapse panel" onClick={() => setCollapsed(true)}>
              <PanelLeft size={15} />
            </button>
          </div>
          {tab === 'layers' ? (
            <>
              <Pages ctx={ctx} open={pagesOpen} setOpen={setPagesOpen} />
              <div className="flex h-10 shrink-0 items-center px-4 text-[12px] font-semibold">Layers</div>
              <Layers ctx={ctx} renaming={renaming} setRenaming={setRenaming} />
            </>
          ) : tab === 'playbook' ? (
            <PlaybookPanel ctx={ctx} />
          ) : tab === 'history' ? (
            <HistoryPanel ctx={ctx} />
          ) : (
            <Assets ctx={ctx} />
          )}
        </aside>
      )}
    </div>
  );
}

function FileName({ ctx, onBack }: { ctx: EditorCtx; onBack: () => void }) {
  const st = ctx.store;
  const [edit, setEdit] = useState(false);
  const [menu, setMenu] = useState(false);
  if (edit)
    return (
      <input
        autoFocus
        defaultValue={st.doc.name}
        className="h-7 min-w-0 flex-1 rounded-[5px] border border-[#0D99FF] bg-[#383838] px-2 text-[13px] font-semibold text-white outline-none"
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setEdit(false);
        }}
        onBlur={(e) => {
          const v = e.currentTarget.value.trim();
          if (v && v !== st.doc.name) st.edit((d) => (d.doc.name = v));
          setEdit(false);
        }}
      />
    );
  const item = (label: string, fn: () => void, key?: string) => (
    <button
      className="flex h-7 w-full items-center px-3 text-left text-[12px] text-white hover:bg-[#0D99FF]"
      onClick={() => {
        setMenu(false);
        fn();
      }}
    >
      {label}
      {key && <span className="ml-auto text-[11px] text-[#9a9a9a]">{key}</span>}
    </button>
  );
  return (
    <div className="relative min-w-0 flex-1">
      <div className="flex min-w-0 items-center gap-0.5">
        <button className="min-w-0 truncate rounded-[5px] px-1 py-0.5 text-left text-[13px] font-semibold hover:bg-[#3a3a3a]" title="Rename" onDoubleClick={() => setEdit(true)}>
          {st.doc.name}
        </button>
        <button className="grid size-6 shrink-0 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="File menu" onClick={() => setMenu((m) => !m)}>
          <ChevronDown size={13} />
        </button>
      </div>
      <div className="px-1 text-[11.5px] text-[#9a9a9a]">Drafts</div>
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
          <div className="absolute left-0 top-8 z-50 w-[220px] rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40">
            {item('Back to files', onBack)}
            {item('Rename', () => setEdit(true))}
            {item('Save', () => runAction(ctx, 'view.save'), keyLabel('mod+KeyS'))}
            <div className="my-1 h-px bg-[#383838]" />
            {item('Actions…', () => runAction(ctx, 'view.quick'), keyLabel('mod+KeyK'))}
            {item('Keyboard shortcuts', () => runAction(ctx, 'view.shortcuts'), keyLabel('ctrl+shift+Slash'))}
            <div className="my-1 h-px bg-[#383838]" />
            {item(`${st.view.rulers ? 'Hide' : 'Show'} rulers`, () => runAction(ctx, 'view.rulers'), keyLabel('shift+KeyR'))}
            {item(`${st.view.outlines ? 'Hide' : 'Show'} outlines`, () => runAction(ctx, 'view.outlines'), keyLabel('mod+KeyY'))}
            {item(`${st.view.pixelGrid ? 'Hide' : 'Show'} pixel grid`, () => runAction(ctx, 'view.pixelGrid'), keyLabel('shift+Quote'))}
            {item(`${st.view.guides ? 'Hide' : 'Show'} layout guides`, () => runAction(ctx, 'view.guides'), keyLabel('ctrl+KeyG'))}
            {item(`${st.view.comments ? 'Hide' : 'Show'} comments`, () => runAction(ctx, 'view.comments'), keyLabel('shift+KeyC'))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- pages ---------- */

function Pages({ ctx, open, setOpen }: { ctx: EditorCtx; open: boolean; setOpen: (v: boolean) => void }) {
  const st = ctx.store;
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [search, setSearch] = useState<string | null>(null);
  const add = () => {
    const id = `p-${uid()}`;
    st.edit((d) => {
      d.doc.pages = [...d.doc.pages, { id, name: `Page ${d.doc.pages.length + 1}`, children: [], bg: '#F5F5F5' }];
    });
    st.setPageId(id);
    setRenaming(id);
  };
  return (
    <div className="shrink-0 border-b pb-1" style={{ borderColor: C.line }}>
      <div className="flex h-10 items-center px-4">
        <button className="flex items-center gap-1 text-[12px] font-semibold" onClick={() => setOpen(!open)}>
          Pages
        </button>
        <button className="ml-auto grid size-7 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="Search pages" onClick={() => (setOpen(true), setSearch((q) => (q === null ? '' : null)))}>
          <Search size={14} />
        </button>
        <button className="grid size-7 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" title="Add page" onClick={add}>
          <Plus size={15} />
        </button>
      </div>
      {search !== null && (
        <div className="px-2 pb-1">
          <input
            autoFocus
            className="h-7 w-full rounded-[5px] border border-[#0D99FF] bg-[#383838] px-2 text-[12px] text-white outline-none"
            placeholder="Find a page"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') setSearch(null);
            }}
          />
        </div>
      )}
      {open && (
        <div className="max-h-[240px] overflow-y-auto px-2">
          {st.doc.pages.filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase())).map((p) => (
            <div
              key={p.id}
              className="flex h-8 cursor-default items-center rounded-[5px] px-2 text-[12px]"
              style={{ background: p.id === st.pageId ? '#383838' : undefined, fontWeight: p.id === st.pageId ? 600 : 400 }}
              onClick={() => st.setPageId(p.id)}
              onDoubleClick={() => setRenaming(p.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                setMenu({ id: p.id, x: e.clientX, y: e.clientY });
              }}
            >
              {renaming === p.id ? (
                <input
                  autoFocus
                  defaultValue={p.name}
                  className="h-6 w-full rounded-[4px] border border-[#0D99FF] bg-[#2c2c2c] px-1 text-[11.5px] text-white outline-none"
                  onFocus={(e) => e.currentTarget.select()}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') setRenaming(null);
                  }}
                  onBlur={(e) => {
                    const v = e.currentTarget.value.trim();
                    if (v) st.edit((d) => (d.page(p.id)!.name = v));
                    setRenaming(null);
                  }}
                />
              ) : (
                <>
                  <span className="truncate">{p.name}</span>
                  {p.madeBy && <TeamFaces m={p.madeBy} size={14} date="day" className="ml-auto pl-2" />}
                </>
              )}
            </div>
          ))}
        </div>
      )}
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} onContextMenu={(e) => (e.preventDefault(), setMenu(null))} />
          <div className="fixed z-50 w-[180px] rounded-lg bg-[#1E1E1E] py-1.5 shadow-2xl ring-1 ring-black/40" style={{ left: menu.x, top: menu.y }}>
            <PageMenuBtn
              onClick={() => {
                setRenaming(menu.id);
                setMenu(null);
              }}
            >
              Rename
            </PageMenuBtn>
            <PageMenuBtn
              onClick={() => {
                const src = st.doc.pages.find((p) => p.id === menu.id)!;
                const id = `p-${uid()}`;
                st.edit((d) => {
                  const map = new Map<string, string>();
                  const copy = (nid: string, parent: string): string => {
                    const n = d.doc.nodes[nid];
                    const nn = uid();
                    map.set(nid, nn);
                    const c: BNode = JSON.parse(JSON.stringify(n));
                    c.id = nn;
                    c.parent = parent;
                    d.doc.nodes[nn] = c;
                    c.children = n.children.map((k) => copy(k, nn));
                    return nn;
                  };
                  const kids = src.children.map((k) => copy(k, id));
                  // instances on the copy keep pointing at the original mains, mirrors follow the copy
                  for (const nn of map.values()) {
                    const c = d.doc.nodes[nn];
                    if (c.mainRef && map.has(c.mainRef)) c.mainRef = c.mainRef; // mirrors still reference the main's nodes
                  }
                  d.doc.pages = [...d.doc.pages, { id, name: `${src.name} copy`, children: kids, bg: src.bg }];
                });
                st.setPageId(id);
                setMenu(null);
              }}
            >
              Duplicate page
            </PageMenuBtn>
            <PageMenuBtn
              disabled={st.doc.pages.length < 2}
              onClick={() => {
                const id = menu.id;
                setMenu(null);
                if (st.doc.pages.length < 2) return;
                const next = st.doc.pages.find((p) => p.id !== id)!.id;
                st.setPageId(next);
                st.edit((d) => {
                  const p = d.page(id)!;
                  for (const c of [...p.children]) d.remove(c);
                  d.doc.pages = d.doc.pages.filter((x) => x.id !== id);
                });
              }}
            >
              Delete page
            </PageMenuBtn>
          </div>
        </>
      )}
    </div>
  );
}

const PageMenuBtn = ({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button disabled={disabled} className="flex h-7 w-full items-center px-3 text-left text-[12px] text-white hover:bg-[#0D99FF] disabled:opacity-40 disabled:hover:bg-transparent" onClick={onClick}>
    {children}
  </button>
);

/* ---------- layers ---------- */

function Layers({ ctx, renaming, setRenaming }: { ctx: EditorCtx; renaming: string | null; setRenaming: (id: string | null) => void }) {
  const st = ctx.store;
  const doc = st.doc;
  const page = doc.pages.find((p) => p.id === st.pageId)!;
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [drop, setDrop] = useState<{ id: string; where: 'before' | 'after' | 'inside' } | null>(null);
  const dragIds = useRef<string[]>([]);
  const anchor = useRef<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // ⌥L collapses every layer
  const tick = st.view.collapseTick;
  useEffect(() => {
    if (!tick) return;
    setOpened(new Set());
    setCollapsed(new Set());
  }, [tick]);

  // reveal the selection
  const reveal = useMemo(() => new Set(st.selection.flatMap((s) => (doc.nodes[s] ? ancestors(doc, s) : []))), [st.selection, doc]);
  useEffect(() => {
    if (!st.selection.length) return;
    setCollapsed((c) => {
      const n = new Set(c);
      reveal.forEach((r) => n.delete(r));
      return n;
    });
    setOpened((o) => new Set([...o, ...reveal]));
    const el = listRef.current?.querySelector(`[data-layer="${st.selection[0]}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [st.selection, reveal]);

  const isOpen = (n: BNode) => !collapsed.has(n.id) && (opened.has(n.id) || (isPageLevel(n) && n.children.length < 30 && false));
  const isPageLevel = (n: BNode) => n.parent === page.id;

  const rows: { n: BNode; depth: number }[] = [];
  const walk = (ids: string[], depth: number) => {
    for (const id of [...ids].reverse()) {
      const n = doc.nodes[id];
      if (!n) continue;
      rows.push({ n, depth });
      if (isContainer(n) && n.children.length && isOpen(n)) walk(n.children, depth + 1);
    }
  };
  walk(page.children, 0);

  const toggle = (n: BNode) => {
    if (isOpen(n)) {
      setCollapsed((c) => new Set([...c, n.id]));
      setOpened((o) => {
        const x = new Set(o);
        x.delete(n.id);
        return x;
      });
    } else {
      setCollapsed((c) => {
        const x = new Set(c);
        x.delete(n.id);
        return x;
      });
      setOpened((o) => new Set([...o, n.id]));
    }
  };

  const click = (e: React.MouseEvent, n: BNode) => {
    const sel = st.selRef.current;
    if (e.shiftKey && anchor.current && rows.some((r) => r.n.id === anchor.current)) {
      const a = rows.findIndex((r) => r.n.id === anchor.current);
      const b = rows.findIndex((r) => r.n.id === n.id);
      const range = rows.slice(Math.min(a, b), Math.max(a, b) + 1).filter((r) => r.n.parent === n.parent).map((r) => r.n.id);
      st.setSelection([...new Set([...sel, ...range])]);
      return;
    }
    if (e.metaKey || e.ctrlKey) {
      st.setSelection(sel.includes(n.id) ? sel.filter((s) => s !== n.id) : [...sel.filter((s) => !isAncestor(doc, s, n.id) && !isAncestor(doc, n.id, s)), n.id]);
      anchor.current = n.id;
      return;
    }
    st.setSelection([n.id]);
    anchor.current = n.id;
  };

  const onDrop = () => {
    const target = drop;
    setDrop(null);
    const ids = docOrder(doc, dragIds.current).filter((i) => doc.nodes[i] && !insideInstance(doc, i));
    dragIds.current = [];
    if (!target || !ids.length) return;
    const t = doc.nodes[target.id];
    if (!t || ids.includes(t.id) || ids.some((i) => isAncestor(doc, i, t.id))) return;
    st.edit((d) => {
      if (target.where === 'inside') {
        for (const id of ids) reparent(d, id, t.id);
        return;
      }
      // list is drawn top-first: "before" (above) means later in the children array
      const parent = t.parent;
      for (const id of ids) {
        if (d.get(id)!.parent !== parent) reparent(d, id, parent);
        const k = d.kids(parent);
        k.splice(k.indexOf(id), 1);
      }
      const k = d.kids(parent);
      const at = k.indexOf(t.id) + (target.where === 'before' ? 1 : 0);
      k.splice(at, 0, ...ids);
    });
    st.setSelection(ids);
  };

  return (
    <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto pb-6" onClick={(e) => e.target === e.currentTarget && st.setSelection([])}>
      {rows.length === 0 && <div className="px-4 py-2 text-[11px] leading-relaxed text-[#8c8c8c]">Press F to draw a frame, R for a rectangle, T for text.</div>}
      {rows.map(({ n, depth }) => {
        const selected = st.selection.includes(n.id);
        const parentSelected = !selected && ancestors(doc, n.id).some((a) => st.selection.includes(a));
        const comp = n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'COMPONENT_SET' || !!n.mainRef;
        const dropHere = drop?.id === n.id;
        return (
          <div
            key={n.id}
            data-layer={n.id}
            draggable={renaming !== n.id}
            className="group relative flex h-8 cursor-default items-center pr-2 text-[12px]"
            style={{
              paddingLeft: 8 + depth * 16,
              background: selected ? 'rgba(13,153,255,0.28)' : parentSelected ? 'rgba(13,153,255,0.10)' : undefined,
              color: comp ? '#c7a4ff' : n.visible ? '#fff' : '#777',
              boxShadow: dropHere && drop?.where === 'inside' ? `inset 0 0 0 2px ${C.blue}` : undefined,
            }}
            onClick={(e) => click(e, n)}
            onDoubleClick={() => setRenaming(n.id)}
            onDragStart={(e) => {
              dragIds.current = st.selRef.current.includes(n.id) ? st.selRef.current : [n.id];
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', n.id);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              const r = e.currentTarget.getBoundingClientRect();
              const y = (e.clientY - r.top) / r.height;
              const canInside = isContainer(n) && n.type !== 'INSTANCE' && !insideInstance(doc, n.id);
              const where = canInside && y > 0.3 && y < 0.7 ? 'inside' : y < 0.5 ? 'before' : 'after';
              if (drop?.id !== n.id || drop.where !== where) setDrop({ id: n.id, where });
            }}
            onDragLeave={() => undefined}
            onDrop={(e) => {
              e.preventDefault();
              onDrop();
            }}
            onDragEnd={() => setDrop(null)}
            onMouseEnter={() => st.setLayerHover(n.id)}
            onMouseLeave={() => st.setLayerHover(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              if (!st.selRef.current.includes(n.id)) st.setSelection([n.id]);
              ctx.ui.openMenu(e.clientX, e.clientY);
            }}
          >
            {dropHere && drop?.where !== 'inside' && <span className="pointer-events-none absolute right-0 h-[2px] bg-[#0D99FF]" style={{ left: 8 + depth * 16, top: drop?.where === 'before' ? 0 : undefined, bottom: drop?.where === 'after' ? 0 : undefined }} />}
            <span className="grid w-4 shrink-0 place-items-center text-[#8c8c8c]">
              {isContainer(n) && n.children.length > 0 && (
                <button
                  className="grid size-4 place-items-center hover:text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(n);
                  }}
                >
                  {isOpen(n) ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                </button>
              )}
            </span>
            <span className="mr-1.5 grid w-4 shrink-0 place-items-center" style={{ color: comp ? C.purple : '#b3b3b3' }}>
              <LayerIcon n={n} />
            </span>
            {renaming === n.id ? (
              <input
                autoFocus
                defaultValue={displayName(doc, n)}
                className="h-6 min-w-0 flex-1 rounded-[4px] border border-[#0D99FF] bg-[#2c2c2c] px-1 text-[11.5px] text-white outline-none"
                onFocus={(e) => e.currentTarget.select()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') e.currentTarget.blur();
                  if (e.key === 'Escape') setRenaming(null);
                  if (e.key === 'Tab') {
                    // Tab moves the rename to the next layer, like Figma
                    e.preventDefault();
                    e.currentTarget.blur();
                    const i = rows.findIndex((r) => r.n.id === n.id);
                    const next = rows[i + (e.shiftKey ? -1 : 1)];
                    if (next) setTimeout(() => setRenaming(next.n.id), 0);
                  }
                }}
                onBlur={(e) => {
                  const v = e.currentTarget.value.trim();
                  if (v && v !== displayName(doc, n)) st.edit((d) => renameNode(d, n.id, v));
                  setRenaming(null);
                }}
              />
            ) : (
              <>
                <span className={`min-w-0 truncate ${isFrameish(n) && depth === 0 ? 'font-medium' : ''}`}>{displayName(doc, n)}</span>
                {/* variable modes set on this layer, like Figma's mode tag */}
                {modeTags(doc.variables, n).length > 0 && (
                  <span className="ml-1.5 shrink-0 truncate rounded bg-[#2F3B4E] px-1 text-[9.5px] text-[#9cc9f5]" title={modeTags(doc.variables, n).join(', ')}>
                    {modeTags(doc.variables, n)[0]}
                    {modeTags(doc.variables, n).length > 1 ? ` +${modeTags(doc.variables, n).length - 1}` : ''}
                  </span>
                )}
                <span className="flex-1" />
              </>
            )}
            <span className={`ml-1 flex shrink-0 items-center gap-0.5 ${n.locked || !n.visible ? '' : 'opacity-0 group-hover:opacity-100'}`}>
              <button
                className="grid size-5 place-items-center rounded text-[#b3b3b3] hover:text-white"
                title={n.locked ? 'Unlock (⇧⌘L)' : 'Lock (⇧⌘L)'}
                onClick={(e) => {
                  e.stopPropagation();
                  st.edit((d) => (d.mut(n.id).locked = !n.locked));
                }}
              >
                {n.locked ? <Lock size={11} /> : <LockOpen size={11} />}
              </button>
              <button
                className="grid size-5 place-items-center rounded text-[#b3b3b3] hover:text-white"
                title={n.visible ? 'Hide (⇧⌘H)' : 'Show (⇧⌘H)'}
                onClick={(e) => {
                  e.stopPropagation();
                  st.edit((d) => setProps(d, n.id, { visible: !n.visible }));
                }}
              >
                {n.visible ? <Eye size={11} /> : <EyeOff size={11} />}
              </button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- assets ---------- */

function Assets({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const doc = st.doc;
  const [q, setQ] = useState('');
  const v = useView('assets');
  // Figma: a component set is one asset ("Includes 2 variants"), found by its name or a variant's values
  const needle = q.trim().toLowerCase();
  const assets = componentEntries(doc).filter((e) => !needle || e.name.toLowerCase().includes(needle) || (e.variants > 0 && (doc.nodes[e.key]?.children ?? []).some((c) => (doc.nodes[c]?.name ?? '').toLowerCase().includes(needle))));
  const pages = doc.pages.map((p) => ({ p, list: assets.filter((e) => e.page === p.id) })).filter((x) => x.list.length);
  const folders = v.folders && pages.length > 1;
  const insert = (id: string) => {
    const cam = st.camRef.current;
    const vp = ctx.viewport();
    const c = doc.nodes[id];
    const cx = (vp.w / 2 - cam.x) / cam.zoom;
    const cy = (vp.h / 2 - cam.y) / cam.zoom;
    // into the selected frame when there is one
    const selFrame = st.selRef.current.map((s) => doc.nodes[s]).find((n) => n && isFrameish(n) && n.type !== 'INSTANCE' && n.id !== id && !ancestors(doc, n.id).includes(id) && n.id !== c.parent);
    const parent = selFrame?.id ?? st.pageRef.current;
    const pa = selFrame ? absPos(doc, selFrame.id) : { x: 0, y: 0 };
    const x = selFrame ? Math.max(0, (selFrame.w - c.w) / 2) : cx - c.w / 2 - pa.x;
    const y = selFrame ? Math.max(0, (selFrame.h - c.h) / 2) : cy - c.h / 2 - pa.y;
    const nid = st.edit((d) => createInstance(d, id, parent, x, y));
    st.setSelection([nid]);
  };
  const tile = (e: CompEntry) => {
    const info = e.variants ? `Includes ${e.variants} variants` : '';
    return (
      <button
        key={e.key}
        draggable
        onDragStart={(ev) => {
          ev.dataTransfer.setData('application/x-board-component', e.target);
          ev.dataTransfer.effectAllowed = 'copy';
        }}
        onClick={() => insert(e.target)}
        className={v.grid ? 'flex min-w-0 flex-col gap-1 rounded-md p-1 text-left hover:bg-[#383838] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0D99FF]' : 'flex h-12 min-w-0 items-center gap-2.5 rounded-md px-1.5 text-left hover:bg-[#383838] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0D99FF]'}
        title={`${e.name}${info ? `\n${info}` : ''}\nClick or press Enter to insert, or drag onto the canvas`}
        aria-label={info ? `${e.name}, ${info.toLowerCase()}` : e.name}
        data-asset={e.name}
      >
        <div className="shrink-0 overflow-hidden rounded-[5px] bg-[#1e1e1e]">
          <Thumb doc={doc} ids={[e.target]} width={v.grid ? 104 : 40} height={v.grid ? 72 : 40} />
        </div>
        <span className="min-w-0 truncate text-[10.5px] text-[#e6e6e6]">{e.name}</span>
      </button>
    );
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-1 p-2">
        <label className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-[5px] bg-[#383838] px-2">
          <Search size={12} className="text-[#8c8c8c]" />
          <input data-assets-search className="w-full bg-transparent text-[11px] text-white outline-none placeholder:text-[#8c8c8c]" placeholder="Search components" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
        </label>
        <ViewSettings kind="assets" />
      </div>
      <div className="px-4 pb-1 text-[11px] font-semibold text-[#e6e6e6]">Created in this file</div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        {pages.length === 0 && (needle ? <div className="px-2 py-6 text-center text-[11px] text-[#b3b3b3]">No results for &apos;{q.trim()}&apos;</div> : <div className="px-2 py-2 text-[11px] leading-relaxed text-[#8c8c8c]">No components yet. Select a frame and press ⌥⌘K to make one — it appears here to drag onto the canvas.</div>)}
        {(folders ? pages : [{ p: null, list: assets }]).map(({ p, list }) =>
          list.length ? (
            <div key={p?.id ?? 'all'} className="mb-3">
              {p && <div className="px-2 py-1.5 text-[11px] font-semibold text-[#b3b3b3]">{p.name}</div>}
              <div className={v.grid ? 'grid grid-cols-2 gap-2' : 'flex flex-col'}>{list.map(tile)}</div>
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}
