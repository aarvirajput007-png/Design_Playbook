import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { anchorComments } from '../board/comments';
import { Copy, Home, MoreHorizontal, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useToast } from '../lib/toast';
import { useHash } from '../lib/route';
import { ACTIONS, CLIP_PREFIX, buildClip, copiedReactionText, cutCopiedReaction, fallbackClip, fitBox, matches, pageBounds, pasteClip, pasteReactionText, readClipText, rememberClip, runAction, type EditorCtx } from '../board/actions';
import { Canvas, placeImages, placeSvg } from '../board/Canvas';
import { looksLikeSvg } from '../board/svgImport';
import { ContextMenu, QuickActions, ShortcutsPanel, Toolbar } from '../board/Chrome';
import { Present } from '../board/Player';
import { deleteNodes, makeNode, newDoc } from '../board/doc';
import { LeftPanel } from '../board/LeftPanel';
import { FindReplace } from '../board/FindReplace';
import { ToolsHost } from '../board/Tools';
import { useSystemFonts } from '../board/SystemPanel';
import { VariablesView } from '../board/VariablesView';
import { migrateDoc } from '../board/system';
import { RightPanel } from '../board/RightPanel';
import { Thumb } from '../board/render';
import { boardApi, useBoardStore } from '../board/store';
import { download, exportNode } from '../board/exporter';
import type { BoardDoc } from '../board/types';
import { isTextEntry } from '../board/ui';

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Roboto:wght@300;400;500;700;900&family=Poppins:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap';

function useBoardFonts() {
  useEffect(() => {
    if (document.querySelector('link[data-board-fonts]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONT_HREF;
    l.dataset.boardFonts = '1';
    document.head.appendChild(l);
  }, []);
}

/** #/board → file browser, #/board/<id> → editor */
export function BoardPage() {
  const hash = useHash();
  const id = hash.replace(/^#\/?/, '').split('?')[0].split('/')[1];
  useBoardFonts();
  return (
    <div className="flex h-full min-h-0 flex-col">
      <FileTabs current={id ?? null} />
      <div className="min-h-0 flex-1">{id ? <EditorLoader key={id} id={id} /> : <Files />}</div>
    </div>
  );
}

const open = (id: string | null) => (window.location.hash = id ? `/board/${id}` : '/board');

/* ---------- open files as tabs, like Figma's tab bar: several files open, one in view ---------- */

type FileTab = { id: string; name: string };
const TABS_KEY = 'form.board.tabs';
let tabs: FileTab[] = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(TABS_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((t) => t && typeof t.id === 'string') : [];
  } catch {
    return [];
  }
})();
const tabSubs = new Set<() => void>();
const tabStore = {
  get: () => tabs,
  subscribe: (f: () => void) => {
    tabSubs.add(f);
    return () => void tabSubs.delete(f);
  },
  set(next: FileTab[]) {
    tabs = next;
    try {
      localStorage.setItem(TABS_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    tabSubs.forEach((f) => f());
  },
  /** a file that is open (or just renamed) has a tab */
  upsert(id: string, name: string) {
    const t = tabs.find((x) => x.id === id);
    if (t && t.name === name) return;
    tabStore.set(t ? tabs.map((x) => (x.id === id ? { ...x, name } : x)) : [...tabs, { id, name }]);
  },
  close(id: string) {
    tabStore.set(tabs.filter((x) => x.id !== id));
  },
};
const useTabs = () => useSyncExternalStore(tabStore.subscribe, tabStore.get);

function FileTabs({ current }: { current: string | null }) {
  const list = useTabs();
  const closeTab = (id: string) => {
    const i = list.findIndex((t) => t.id === id);
    tabStore.close(id);
    // closing the file in view shows its neighbour, or the file browser when it was the last one
    if (id === current) {
      const rest = list.filter((t) => t.id !== id);
      open(rest[Math.min(i, rest.length - 1)]?.id ?? null);
    }
  };
  return (
    <div data-file-tabs className="flex h-11 shrink-0 items-stretch border-b border-line bg-panel text-[12.5px]">
      <button className={`grid w-[60px] shrink-0 place-items-center border-r border-line text-muted hover:text-ink ${current ? '' : 'bg-surface text-ink'}`} title="All files" aria-label="All files" onClick={() => open(null)}>
        <Home size={16} />
      </button>
      <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto">
        {list.map((t) => (
          <div
            key={t.id}
            data-file-tab={t.id}
            role="tab"
            aria-selected={t.id === current}
            className={`group flex max-w-[220px] min-w-[120px] cursor-default items-center gap-2 border-r border-line pl-3 pr-1.5 ${t.id === current ? 'bg-surface text-ink' : 'text-muted hover:bg-hover hover:text-ink'}`}
            onClick={() => t.id !== current && open(t.id)}
            onAuxClick={(e) => e.button === 1 && closeTab(t.id)}
            title={t.name}
          >
            <span className="min-w-0 flex-1 truncate">{t.name}</span>
            <button
              className={`grid size-5 shrink-0 place-items-center rounded text-muted hover:bg-line hover:text-ink ${t.id === current ? '' : 'opacity-0 group-hover:opacity-100'}`}
              aria-label={`Close ${t.name}`}
              onClick={(e) => (e.stopPropagation(), closeTab(t.id))}
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
      <button className="grid w-10 shrink-0 place-items-center border-l border-line text-muted hover:text-ink" title="Open another file" aria-label="Open another file" onClick={() => open(null)}>
        <Plus size={14} />
      </button>
    </div>
  );
}

/* ---------- file browser ---------- */

function Files() {
  const [list, setList] = useState<BoardDoc[] | null>(null);
  const toast = useToast();
  const [menu, setMenu] = useState<string | null>(null);
  /** the file being renamed in place, with the name as typed so far */
  const [naming, setNaming] = useState<{ id: string; name: string } | null>(null);
  const rename = async () => {
    if (!naming) return;
    const name = naming.name.trim();
    const was = list?.find((b) => b.id === naming.id)?.name;
    setNaming(null);
    if (!name || name === was) return;
    // the name is board metadata: a patch with no layers, so the open file (if any) keeps its version
    const r = await boardApi.patch(naming.id, { nodes: {}, meta: { name } });
    if (r !== 'ok') toast('Could not rename: the file is being edited elsewhere');
    load();
  };
  // Figma's file browser: one click selects, double-click or Enter opens
  const [picked, setPicked] = useState<string | null>(null);
  const load = useCallback(() => void boardApi.list().then(setList), []);
  useEffect(load, [load]);
  const create = async () => {
    const d = newDoc('Untitled');
    await boardApi.save(d);
    open(d.id);
  };
  const sorted = list ? [...list].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')) : null;
  return (
    <div className="h-full overflow-y-auto px-8 pb-12 pt-6 max-lg:px-6" onClick={() => setPicked(null)}>
      <div className="mb-5 flex items-center gap-3">
        <h1 className="text-[20px] font-semibold tracking-[-0.01em]">Drafts</h1>
        {sorted && <span className="text-[12.5px] text-muted">{sorted.length} file{sorted.length === 1 ? '' : 's'}</span>}
        <button className="btn btn-primary ml-auto" onClick={create}>
          <Plus size={15} /> New design file
        </button>
      </div>
      {list === null ? (
        <div className="text-[13px] text-muted">Loading…</div>
      ) : list.length === 0 ? (
        <button onClick={create} className="grid h-[220px] w-full place-items-center rounded-xl border border-dashed border-line text-[13px] text-muted hover:border-accent hover:text-ink">
          No boards yet — start a design file
        </button>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
          {sorted!.map((b) => {
            const page = b.pages[0];
            return (
              <div key={b.id} className="group relative">
                <button
                  className={`block w-full overflow-hidden border-2 bg-surface text-left outline-none transition-[border-color,box-shadow] ${naming?.id === b.id ? 'rounded-t-xl border-b-0 border-[#2f80ed]' : 'rounded-xl'} ${picked === b.id || naming?.id === b.id ? 'border-[#2f80ed] shadow-[0_0_0_3px_rgba(47,128,237,0.25)]' : 'border-line hover:border-[#4a5352]'}`}
                  onClick={(e) => (e.stopPropagation(), setPicked(b.id))}
                  onDoubleClick={() => (tabStore.upsert(b.id, b.name), open(b.id))}
                  onKeyDown={(e) => e.key === 'Enter' && open(b.id)}
                  onFocus={() => setPicked(b.id)}
                  aria-pressed={picked === b.id}
                  title="Double-click to open"
                >
                  <div className="h-[150px] overflow-hidden" style={{ background: page?.bg ?? '#F5F5F5' }}>
                    {page && <Thumb doc={b} ids={page.children} width={300} height={150} bg={page.bg} />}
                  </div>
                  {naming?.id !== b.id && (
                    <div className="border-t border-line px-3.5 py-3">
                      <div className="truncate text-[13.5px] font-medium">{b.name}</div>
                      <div className="mt-0.5 text-[11.5px] text-muted">
                        Edited {timeAgo(b.updatedAt)} · {b.pages.length} page{b.pages.length === 1 ? '' : 's'}
                      </div>
                    </div>
                  )}
                </button>
                {naming?.id === b.id && (
                  /* outside the card button: a field inside a button is not focusable on its own */
                  <div className="rounded-b-xl border-2 border-t-0 border-[#2f80ed] bg-surface px-3.5 py-2.5">
                    <input
                      className="field h-8 text-[13.5px] font-medium"
                      autoFocus
                      value={naming.name}
                      aria-label="File name"
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setNaming({ id: b.id, name: e.target.value })}
                      onBlur={rename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                        if (e.key === 'Escape') setNaming(null);
                      }}
                    />
                    <div className="mt-1 text-[11.5px] text-muted">Enter to save · Esc to cancel</div>
                  </div>
                )}
                <button className="icon-btn absolute right-2 top-2 bg-panel/80 opacity-0 group-hover:opacity-100" onClick={() => setMenu(menu === b.id ? null : b.id)} aria-label="File options">
                  <MoreHorizontal size={15} />
                </button>
                {menu === b.id && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setMenu(null)} />
                    <div className="absolute right-2 top-11 z-40 w-[170px] rounded-lg border border-line bg-hover py-1 shadow-xl">
                      <button
                        className="flex h-8 w-full items-center gap-2 px-3 text-[12.5px] hover:bg-surface"
                        onClick={() => {
                          setMenu(null);
                          setNaming({ id: b.id, name: b.name });
                        }}
                      >
                        <Pencil size={13} /> Rename
                      </button>
                      <button
                        className="flex h-8 w-full items-center gap-2 px-3 text-[12.5px] hover:bg-surface"
                        onClick={async () => {
                          setMenu(null);
                          // the list holds a light preview; duplicate the full file
                          const full = await fetch(`/api/boards/${b.id}`).then((r) => r.json());
                          const copy = { ...full, id: newDoc().id, name: `${b.name} (copy)` };
                          await boardApi.save(copy);
                          load();
                        }}
                      >
                        <Copy size={13} /> Duplicate
                      </button>
                      <button
                        className="flex h-8 w-full items-center gap-2 px-3 text-[12.5px] text-red-300 hover:bg-surface"
                        onClick={async () => {
                          setMenu(null);
                          if (!confirm(`Delete “${b.name}”? This can’t be undone.`)) return;
                          await boardApi.remove(b.id);
                          load();
                        }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function timeAgo(iso?: string) {
  if (!iso) return 'just now';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

/* ---------- editor ---------- */

function EditorLoader({ id }: { id: string }) {
  const [doc, setDoc] = useState<BoardDoc | null | 'missing'>(null);
  useEffect(() => {
    // files made with the first kit model become real variables on open
    void boardApi.get(id).then((d) => setDoc(d ? anchorComments(migrateDoc(d)) : 'missing'));
  }, [id]);
  if (doc === null) return <div className="grid h-full place-items-center text-[13px] text-muted">Opening…</div>;
  if (doc === 'missing')
    return (
      <div className="grid h-full place-items-center text-[13px] text-muted">
        <div className="text-center">
          This board doesn’t exist.{' '}
          <button className="text-accent underline" onClick={() => open(null)}>
            Back to files
          </button>
        </div>
      </div>
    );
  return <Editor initial={doc} />;
}

function Editor({ initial }: { initial: BoardDoc }) {
  const st = useBoardStore(initial);
  useSystemFonts(st.doc);
  // the open file has a tab, named after it (renames follow)
  useEffect(() => tabStore.upsert(initial.id, st.doc.name), [initial.id, st.doc.name]);
  // the Variables view (left rail › Variables, ⌥5, or from any picker)
  const [varsView, setVarsView] = useState<{ kits?: boolean } | null>(null);
  useEffect(() => {
    const on = (e: Event) => setVarsView((e as CustomEvent).detail ?? {});
    window.addEventListener('board:variables', on);
    return () => window.removeEventListener('board:variables', on);
  }, []);
  const toast = useToast();
  const canvasBox = useRef<HTMLDivElement>(null);
  const [shortcuts, setShortcuts] = useState(false);
  const [find, setFind] = useState(false);
  const [quick, setQuick] = useState(false);
  const [hideUI, setHideUI] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; at: { x: number; y: number } } | null>(null);
  const [presenting, setPresenting] = useState(false);
  // a copied flow link (#/board/<id>?present=<frame>) opens the player on that flow
  const [presentFrom, setPresentFrom] = useState<string | undefined>(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('present') ?? undefined);
  // the player in its own browser tab (Figma's Present opens one): …?present=<frame>&tab=1
  const presentTab = useMemo(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tab') === '1', []);
  useEffect(() => {
    if (presentFrom) setPresenting(true);
    const on = () => {
      const f = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('present');
      if (f) (setPresentFrom(f), setPresenting(true));
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [previewing, setPreviewing] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const pasteMode = useRef<'normal' | 'over'>('normal');
  const clipEventFired = useRef(false);

  const ctx: EditorCtx = useMemo(
    () => ({
      store: st,
      viewport: () => ({ w: canvasBox.current?.clientWidth ?? 800, h: canvasBox.current?.clientHeight ?? 600 }),
      toast,
      ui: {
        toggleShortcuts: () => setShortcuts((s) => !s),
        toggleFind: () => setFind((f) => !f),
        openMenu: (x, y) => {
          const cam = st.camRef.current;
          const r = canvasBox.current?.getBoundingClientRect();
          setMenu({ x, y, at: { x: ((r ? r.width / 2 : 0) - cam.x) / cam.zoom, y: ((r ? r.height / 2 : 0) - cam.y) / cam.zoom } });
        },
        toggleQuick: () => setQuick((s) => !s),
        toggleUI: () => setHideUI((s) => !s),
        rename: (id) => setRenaming(id),
        pickImage: () => imageInput.current?.click(),
        present: () => setPresenting(true),
        preview: () => setPreviewing((v) => !v),
        exportSelection: async () => {
          for (const id of st.selRef.current) {
            const n = st.docRef.current.nodes[id];
            try {
              download(await exportNode(st.docRef.current, id, 'PNG', 2), `${n.name}@2x.png`);
            } catch (e) {
              toast((e as Error).message);
            }
          }
        },
      },
    }),
    [st, toast],
  );
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  // dev only: lets the browser QA scripts read editor state
  if (import.meta.env.DEV) (window as unknown as { __board?: typeof st }).__board = st;

  // first view: fit the page
  useEffect(() => {
    const t = setTimeout(() => fitBox(ctxRef.current, pageBounds(st.docRef.current, st.pageRef.current), 1), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // a safety net: an automatic snapshot when the file opens (at most one every 30 minutes)
  useEffect(() => {
    const d = st.docRef.current;
    if (!Object.keys(d.nodes).length) return;
    void import('../board/History').then(async ({ snapApi }) => {
      const list = await snapApi.list(d.id);
      if (list[0] && Date.now() - new Date(list[0].at).getTime() < 30 * 60 * 1000) return;
      const at = new Date().toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      await snapApi.save(d, `Opened · ${at}`, true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a page seen for the first time is fitted too
  const seen = useRef(new Set<string>([initial.pages[0].id]));
  useEffect(() => {
    if (seen.current.has(st.pageId)) return;
    seen.current.add(st.pageId);
    fitBox(ctxRef.current, pageBounds(st.docRef.current, st.pageId), 1);
  }, [st.pageId, st.docRef]);

  /* keyboard: Figma's keys */
  useEffect(() => {
    const typing = isTextEntry;
    const onKey = (e: KeyboardEvent) => {
      const c = ctxRef.current;
      // a key trigger is being recorded: every key belongs to the recorder
      if (document.querySelector('[data-key-capture]')) return;
      // a dialog (breakpoints, code, compare) owns the keyboard while it's open
      if (presenting || document.querySelector('[data-board-modal]')) return;
      // the colour popover owns Delete / Backspace (it removes the selected gradient stop) and Escape
      if (document.querySelector('[data-paint-popover]') && ['Delete', 'Backspace', 'Escape'].includes(e.key)) return;
      // image crop mode owns Escape / Enter (both leave it, keeping the crop)
      if (document.querySelector('[data-crop-ui]') && ['Escape', 'Enter'].includes(e.key)) return;
      // a slider (the image adjustments) owns its arrow keys: they step it, they don't nudge the layer
      if ((e.target as HTMLInputElement | null)?.type === 'range' && e.key.startsWith('Arrow')) return;
      // vector edit mode owns Enter / Escape (leave) and Delete / Backspace (remove a point)
      if (document.querySelector('[data-vector-edit]') && ['Delete', 'Backspace', 'Escape', 'Enter'].includes(e.key)) return;
      // any open settings card (effect, interaction) takes Escape itself: it must not also select the parent
      if (e.key === 'Escape' && document.querySelector('[data-fx-popover], [data-interaction-card], [data-bar-picker], [data-action-menu], [data-tool-menu], [data-board-popover], [data-cmp-dialog]')) return;
      // Enter / Space on an asset tile inserts it (Figma's keyboard insert), it isn't a canvas key
      if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement | null)?.closest?.('[data-asset]')) return;
      // text being edited keeps its own keys, except the text-style shortcuts
      if (typing(e.target)) {
        if (c.store.editingText) {
          const textIds = ['txt.bold', 'txt.italic', 'txt.underline', 'txt.strike', 'txt.bigger', 'txt.smaller'];
          const a = ACTIONS.find((x) => textIds.includes(x.id) && x.keys?.some((k) => matches(k, e)));
          if (a) {
            e.preventDefault();
            runAction(c, a.id);
          }
        }
        return;
      }
      if (matches('mod+shift+KeyV', e)) pasteMode.current = 'over';
      // copy / cut / paste go through the native clipboard events below; the in-memory copy covers
      // browsers that don't raise them when nothing on the page has a text selection
      if (matches('mod+KeyC', e) || matches('mod+KeyX', e)) {
        const clip = buildClip(c);
        if (clip) rememberClip(clip);
        const cut = matches('mod+KeyX', e);
        clipEventFired.current = false;
        setTimeout(() => {
          if (clipEventFired.current || !cut || !clip) return;
          c.store.edit((d) => deleteNodes(d, c.store.selRef.current));
          c.store.setSelection([]);
        }, 60);
        return;
      }
      if (matches('mod+KeyV', e) || matches('mod+shift+KeyV', e)) {
        if (matches('mod+KeyV', e)) pasteMode.current = 'normal';
        const mode = pasteMode.current;
        clipEventFired.current = false;
        setTimeout(() => {
          if (clipEventFired.current) return;
          const mem = fallbackClip();
          if (mem) pasteClip(ctxRef.current, mem, mode);
          pasteMode.current = 'normal';
        }, 60);
        return;
      }
      for (const a of ACTIONS) {
        if (!a.keys?.some((k) => matches(k, e))) continue;
        e.preventDefault();
        if (a.id.startsWith('tool.') && c.store.editingText) return;
        setMenu(null);
        runAction(c, a.id);
        return;
      }
    };
    const onCopy = (e: ClipboardEvent, cut: boolean) => {
      if (typing(e.target) || typing(document.activeElement)) return;
      clipEventFired.current = true;
      const c = ctxRef.current;
      // a selected connection copies as an interaction (Figma): ⌘V puts it on another layer
      const rt = copiedReactionText(c);
      if (rt) {
        e.preventDefault();
        e.clipboardData?.setData('text/plain', rt);
        if (cut) cutCopiedReaction(c);
        return;
      }
      const clip = buildClip(c);
      if (!clip) return;
      e.preventDefault();
      rememberClip(clip);
      e.clipboardData?.setData('text/plain', CLIP_PREFIX + JSON.stringify(clip));
      // one clipboard with Figma: also write Figma's own format, so ⌘V in Figma pastes the same frames
      void import('../lib/figma-clipboard').then((m) => m.shareCopyWithFigma(c.store.docRef.current, clip.roots.map((r) => r.srcId!).filter(Boolean), CLIP_PREFIX + JSON.stringify(clip)));
      if (cut) c.store.edit((d) => deleteNodes(d, c.store.selRef.current));
      if (cut) c.store.setSelection([]);
    };
    const onPaste = (e: ClipboardEvent) => {
      if (typing(e.target) || typing(document.activeElement)) return;
      clipEventFired.current = true;
      const c = ctxRef.current;
      e.preventDefault();
      const mode = pasteMode.current;
      pasteMode.current = 'normal';
      const dt = e.clipboardData;
      const files = [...(dt?.files ?? [])].filter((f) => f.type.startsWith('image/'));
      const text = dt?.getData('text/plain');
      if (pasteReactionText(c, text)) return;
      const clip = readClipText(text);
      if (clip) return pasteClip(c, clip, mode);
      // a Figma copy: rebuild it as Board layers
      const html = dt?.getData('text/html');
      if (html && html.includes('(figma)')) {
        void fetch('/api/figma-pastes', { method: 'POST', headers: { 'content-type': 'text/html' }, body: html }).catch(() => {});
        void import('../lib/figma-clipboard')
          .then((m) => m.figmaHtmlToClip(html, c.store.pageRef.current, c.store.docRef.current))
          .then(({ clip: fc, notes }) => {
            pasteClip(ctxRef.current, fc, mode);
            c.toast(notes.length ? `Pasted from Figma · ${notes[0]}` : 'Pasted from Figma');
          })
          .catch((err: Error) => c.toast(`Couldn’t read the Figma copy: ${err.message}`));
        return;
      }
      if (files.length) return void placeImages(c, files);
      // SVG markup (Figma's Copy as SVG, Form's Illustrations, a code editor) → editable vectors
      if (looksLikeSvg(text)) return void placeSvg(c, text!);
      if (text && text.trim()) {
        // plain text becomes a text layer in the middle of the view
        const cam = c.store.camRef.current;
        const vp = c.viewport();
        const id = c.store.edit((d) => {
          const n = makeNode('TEXT', c.store.pageRef.current, { x: (vp.w / 2 - cam.x) / cam.zoom, y: (vp.h / 2 - cam.y) / cam.zoom }, { text: text.trim(), name: text.trim().slice(0, 60) });
          d.add(n);
          return n.id;
        });
        c.store.setSelection([id]);
        return;
      }
      const mem = fallbackClip();
      if (mem) pasteClip(c, mem, mode);
    };
    const copy = (e: ClipboardEvent) => onCopy(e, false);
    const cut = (e: ClipboardEvent) => onCopy(e, true);
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('copy', copy);
    document.addEventListener('cut', cut);
    document.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('copy', copy);
      document.removeEventListener('cut', cut);
      document.removeEventListener('paste', onPaste);
    };
  }, [presenting]);

  const presentStart = st.selection.length === 1 ? st.selection[0] : undefined;
  // the prototype's own link (Figma's Share › Copy link): this board, playing from a frame
  const protoUrl = (frame?: string) => `${window.location.origin}${window.location.pathname}#/board/${st.doc.id}?present=${frame ?? 'start'}`;
  // Figma's Present: save, then play in a new browser tab
  const presentInTab = () => {
    void st.flush();
    window.open(`${protoUrl(presentStart)}&tab=1`, '_blank');
  };
  const endPresent = () => (setPresenting(false), setPresentFrom(undefined), /[?&]present=/.test(window.location.hash) && history.replaceState(null, '', window.location.href.replace(/\?.*$/, '')));

  return (
    <div className="board-editor flex h-full min-h-0 select-none" style={{ background: '#1E1E1E', fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}>
      {!hideUI && <LeftPanel ctx={ctx} onBack={() => (void st.flush(), open(null))} renaming={renaming} setRenaming={setRenaming} />}
      <div ref={canvasBox} className="relative min-w-0 flex-1">
        <Canvas ctx={ctx} renaming={renaming} setRenaming={setRenaming} onContextMenu={(x, y, at) => setMenu({ x, y, at })} />
        {!hideUI && <Toolbar ctx={ctx} />}
        {menu && (
          <ContextMenu
            ctx={ctx}
            x={menu.x}
            y={menu.y}
            close={() => setMenu(null)}
            onPasteHere={() => {
              const clip = fallbackClip();
              if (clip) pasteClip(ctx, clip, 'here', menu.at);
            }}
          />
        )}
        <ToolsHost ctx={ctx} />
        {varsView && <VariablesView ctx={ctx} close={() => setVarsView(null)} startWithKits={varsView.kits} />}
        {find && <FindReplace ctx={ctx} close={() => setFind(false)} />}
        {quick && <QuickActions ctx={ctx} close={() => setQuick(false)} />}
        {shortcuts && <ShortcutsPanel close={() => setShortcuts(false)} />}
        {!hideUI && (
          <button
            className="absolute bottom-4 right-4 z-20 grid size-9 place-items-center rounded-full bg-[#2C2C2C] text-[15px] font-semibold text-white shadow-lg ring-1 ring-black/30 hover:bg-[#383838]"
            title="Keyboard shortcuts (⌃⇧?)"
            onClick={() => setShortcuts((s) => !s)}
            onPointerDown={(e) => e.stopPropagation()}
          >
            ?
          </button>
        )}
        {hideUI && <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-md bg-black/60 px-3 py-1.5 text-[11.5px] text-white">UI hidden · ⌘\ to show</div>}
      </div>
      {!hideUI && <RightPanel ctx={ctx} onPresent={presentInTab} />}
      {presenting && (
        <Present
          doc={st.doc}
          pageId={st.pageId}
          startId={presentFrom ?? presentStart}
          tab={presentTab}
          shareUrl={protoUrl}
          // Figma's player comment toggle: here it opens the Board's comment mode
          onComments={() => (endPresent(), st.setView({ comments: true }), st.setTool('COMMENT'))}
          close={() => {
            // a player tab closes itself (the editor is still open in the tab that opened it)
            if (presentTab && window.opener) window.close();
            endPresent();
          }}
        />
      )}
      {previewing && !presenting && <Present windowed doc={st.doc} pageId={st.pageId} startId={presentStart} close={() => setPreviewing(false)} onFull={() => (setPreviewing(false), setPresenting(true))} />}
      <input
        ref={imageInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          if (files.length) void placeImages(ctx, files);
        }}
      />
    </div>
  );
}
