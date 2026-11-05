import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Draft, normalize } from './doc';
import type { BoardDoc, Tool } from './types';

/* ---------- persistence: the local API, falling back to this browser ---------- */

const LS = (id: string) => `board:${id}`;
const PENDING = (id: string) => `board-pending:${id}`;

/** What changed between two versions of a board: only the layers that differ, by reference (every
 *  edit goes through a Draft, which copies just the layers it touches), plus pages and settings. */
export type BoardPatch = { nodes: Record<string, BoardDoc['nodes'][string] | null>; pages?: BoardDoc['pages']; meta?: Record<string, unknown>; base?: number };
export function diffDocs(prev: BoardDoc, next: BoardDoc): BoardPatch | null {
  const nodes: BoardPatch['nodes'] = {};
  let any = false;
  for (const id in next.nodes) if (prev.nodes[id] !== next.nodes[id]) (nodes[id] = next.nodes[id]), (any = true);
  for (const id in prev.nodes) if (!(id in next.nodes)) (nodes[id] = null), (any = true);
  const patch: BoardPatch = { nodes };
  if (prev.pages !== next.pages && JSON.stringify(prev.pages) !== JSON.stringify(next.pages)) (patch.pages = next.pages), (any = true);
  const meta: Record<string, unknown> = {};
  for (const k of new Set([...Object.keys(prev), ...Object.keys(next)])) {
    if (k === 'nodes' || k === 'pages' || k === 'updatedAt' || k === 'version') continue;
    const a = (prev as unknown as Record<string, unknown>)[k];
    const b = (next as unknown as Record<string, unknown>)[k];
    if (a !== b) (meta[k] = b === undefined ? null : b), (any = true);
  }
  if (Object.keys(meta).length) patch.meta = meta;
  return any ? patch : null;
}
function applyBoardPatch(doc: BoardDoc, p: BoardPatch): BoardDoc {
  const nodes = { ...doc.nodes };
  for (const [id, n] of Object.entries(p.nodes)) {
    if (n === null) delete nodes[id];
    else nodes[id] = n;
  }
  const out = { ...doc, nodes, pages: p.pages ?? doc.pages } as BoardDoc & Record<string, unknown>;
  for (const [k, v] of Object.entries(p.meta ?? {})) {
    if (v === null) delete out[k];
    else out[k] = v;
  }
  return out;
}

export const boardApi = {
  async list(): Promise<BoardDoc[]> {
    try {
      const r = await fetch('/api/boards');
      if (!r.ok) throw new Error();
      return await r.json();
    } catch {
      const out: BoardDoc[] = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i)!;
          if (k.startsWith('board:')) out.push(JSON.parse(localStorage.getItem(k)!));
        }
      } catch {
        /* no storage */
      }
      return out.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    }
  },
  async get(id: string): Promise<BoardDoc | null> {
    let server: BoardDoc | null = null;
    let local: BoardDoc | null = null;
    try {
      const r = await fetch(`/api/boards/${id}`);
      if (r.ok) server = await r.json();
    } catch {
      /* offline */
    }
    try {
      const raw = localStorage.getItem(LS(id));
      local = raw ? JSON.parse(raw) : null;
    } catch {
      /* no storage */
    }
    // a tab closed mid-save leaves its unsaved changes (only those) in this browser
    try {
      const raw = localStorage.getItem(PENDING(id));
      if (server && raw) return applyBoardPatch(server, JSON.parse(raw));
    } catch {
      /* unreadable: the server copy stands */
    }
    if (server && local && String(local.updatedAt) > String(server.updatedAt)) return local;
    return server ?? local;
  },
  /** Synchronous last-chance copy when the tab is hidden or closed. */
  backup(doc: BoardDoc) {
    try {
      localStorage.setItem(LS(doc.id), JSON.stringify({ ...doc, updatedAt: new Date().toISOString() }));
    } catch {
      /* too big or blocked */
    }
  },
  /** Send only what changed; the server journals it and snapshots the board now and then.
   *  'stale': the board moved on since this client last saw it (another tab, an export): rebuild the patch on the current board. */
  async patch(id: string, p: BoardPatch): Promise<'ok' | 'stale' | 'refused' | 'offline'> {
    try {
      const r = await fetch(`/api/boards/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p) });
      if (r.ok) return 'ok';
      if (r.status === 409) return ((await r.json().catch(() => ({}))) as { stale?: boolean }).stale ? 'stale' : 'refused';
      return 'offline';
    } catch {
      return 'offline';
    }
  },
  /** This client's changes carried onto the current board: layers as edited here, page lists as the
   *  server has them plus what was added here (a layer deleted here while the board changed elsewhere stays). */
  rebase(fresh: BoardDoc, local: BoardPatch): BoardDoc {
    const nodes = { ...fresh.nodes };
    for (const [id, n] of Object.entries(local.nodes)) {
      if (n === null) {
        if (fresh.nodes[id] && !fresh.nodes[id].children.some((c) => nodes[c] && local.nodes[c] !== null)) delete nodes[id];
      } else nodes[id] = n;
    }
    const pages = fresh.pages.map((pg) => {
      const mine = local.pages?.find((x) => x.id === pg.id);
      if (!mine) return pg;
      const kids = pg.children.filter((c) => nodes[c]);
      for (const c of mine.children) if (!kids.includes(c) && nodes[c] && !fresh.nodes[c]) kids.push(c);
      return { ...pg, ...mine, children: kids };
    });
    for (const pg of local.pages ?? []) if (!pages.some((x) => x.id === pg.id)) pages.push({ ...pg, children: pg.children.filter((c) => nodes[c]) });
    const out = { ...fresh, nodes, pages } as BoardDoc & Record<string, unknown>;
    for (const [k, v] of Object.entries(local.meta ?? {})) {
      if (v === null) delete out[k];
      else out[k] = v;
    }
    return out;
  },
  /** Keep unsaved changes (not the whole board) in this browser until the server has them. */
  keepPending(id: string, p: BoardPatch | null) {
    try {
      if (p) localStorage.setItem(PENDING(id), JSON.stringify(p));
      else localStorage.removeItem(PENDING(id));
    } catch {
      /* too big or blocked: the next save retries */
    }
  },
  async save(doc: BoardDoc): Promise<'server' | 'local'> {
    try {
      const r = await fetch(`/api/boards/${doc.id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc) });
      if (r.ok) return 'server';
    } catch {
      /* fall through */
    }
    try {
      localStorage.setItem(LS(doc.id), JSON.stringify({ ...doc, updatedAt: new Date().toISOString() }));
    } catch {
      /* full */
    }
    return 'local';
  },
  async remove(id: string) {
    await fetch(`/api/boards/${id}`, { method: 'DELETE' }).catch(() => {});
    try {
      localStorage.removeItem(LS(id));
    } catch {
      /* ignore */
    }
  },
};

/* ---------- editor state ---------- */

interface Snap {
  doc: BoardDoc;
  selection: string[];
  pageId: string;
}

export interface Camera {
  x: number; // screen px of page origin
  y: number;
  zoom: number;
}

export interface ViewOpts {
  rulers: boolean;
  pixelGrid: boolean;
  outlines: boolean;
  guides: boolean;
  comments: boolean;
  leftTab: 'layers' | 'assets' | 'playbook' | 'history' | 'system';
  collapseTick: number;
}

const VIEW_DEFAULT: ViewOpts = { rulers: false, pixelGrid: true, outlines: false, guides: true, comments: true, leftTab: 'layers', collapseTick: 0 };

export type SaveState = 'saved' | 'saving' | 'local' | 'dirty';

export function useBoardStore(initial: BoardDoc) {
  const [doc, setDoc] = useState(initial);
  const docRef = useRef(initial);
  // a file reopens on the page it was left on (Figma does the same)
  const [pageId, setPageIdState] = useState(() => {
    try {
      const saved = localStorage.getItem(`board:page:${initial.id}`);
      return saved && initial.pages.some((p) => p.id === saved) ? saved : initial.pages[0].id;
    } catch {
      return initial.pages[0].id;
    }
  });
  const pageRef = useRef(pageId);
  const [selection, setSelState] = useState<string[]>([]);
  const selRef = useRef<string[]>([]);
  const [tool, setTool] = useState<Tool>('MOVE');
  const [editingText, setEditingText] = useState<string | null>(null);
  const [layerHover, setLayerHover] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const cams = useRef<Record<string, Camera>>({});
  // The camera lives outside React state: a pan / zoom must not re-render the editor (layers list,
  // properties panel…). Only what draws in screen space subscribes to it, through useCamera.
  const camRef = useRef<Camera>({ x: 0, y: 0, zoom: 1 });
  const camShown = useRef<Camera>(camRef.current);
  const camSubs = useRef(new Set<() => void>());
  const subscribeCamera = useCallback((fn: () => void) => {
    camSubs.current.add(fn);
    return () => void camSubs.current.delete(fn);
  }, []);
  const getCamera = useCallback(() => camShown.current, []);
  const undoStack = useRef<Snap[]>([]);
  const redoStack = useRef<Snap[]>([]);
  const tx = useRef<Snap | null>(null);
  const [, bump] = useState(0);
  const [view, setViewState] = useState<ViewOpts>(() => {
    try {
      return { ...VIEW_DEFAULT, ...JSON.parse(localStorage.getItem('board:view') ?? '{}'), collapseTick: 0 };
    } catch {
      return VIEW_DEFAULT;
    }
  });
  const setView = useCallback((patch: Partial<ViewOpts> | ((v: ViewOpts) => Partial<ViewOpts>)) => {
    setViewState((v) => {
      const next = { ...v, ...(typeof patch === 'function' ? patch(v) : patch) };
      try {
        localStorage.setItem('board:view', JSON.stringify(next));
      } catch {
        /* private window */
      }
      return next;
    });
  }, []);

  const setSelection = useCallback((ids: string[]) => {
    const clean = ids.filter((id, i) => ids.indexOf(id) === i && docRef.current.nodes[id]);
    selRef.current = clean;
    setSelState(clean);
  }, []);

  // A trackpad fires ~120 wheel events a second; render the camera at most once per screen frame.
  // camRef is updated at once, so handlers that read it always see the latest position.
  const camFrame = useRef(0);
  const setCamera = useCallback((c: Camera) => {
    camRef.current = c;
    cams.current[pageRef.current] = c;
    if (camFrame.current) return;
    camFrame.current = requestAnimationFrame(() => {
      camFrame.current = 0;
      camShown.current = camRef.current;
      camSubs.current.forEach((fn) => fn());
    });
  }, []);

  /* saving: debounced, never two in flight */
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** the board as the server last confirmed it: each save sends the difference from this */
  const savedRef = useRef(initial);
  const saving = useRef(false);
  const flush = useCallback(async () => {
    if (saving.current) {
      saveTimer.current = setTimeout(() => void flush(), 300);
      return;
    }
    saving.current = true;
    setSaveState('saving');
    const sent = docRef.current;
    // only the layers that changed since the server last confirmed; a full save only as a fallback
    const patch = diffDocs(savedRef.current, sent);
    let where: 'server' | 'local' = 'server';
    if (patch) {
      patch.base = (savedRef.current as BoardDoc & { version?: number }).version ?? 0;
      const got = await boardApi.patch(sent.id, patch);
      if (got === 'ok') {
        savedRef.current = { ...sent, version: patch.base + 1 } as BoardDoc;
        if (docRef.current === sent) docRef.current = savedRef.current;
        boardApi.keepPending(sent.id, null);
      } else if (got === 'stale' || got === 'refused') {
        // the board changed under this tab: carry these edits onto the current board, show that, save again
        const fresh = await fetch(`/api/boards/${sent.id}`).then((r) => (r.ok ? (r.json() as Promise<BoardDoc>) : null)).catch(() => null);
        if (fresh) {
          const merged = boardApi.rebase(fresh, patch);
          savedRef.current = fresh;
          if (docRef.current === sent) {
            docRef.current = merged;
            setDoc(merged);
          }
          dirty.current = true;
          saveTimer.current = setTimeout(() => void flush(), 50);
          setSaveState('dirty');
          saving.current = false;
          return;
        }
        where = 'local';
        boardApi.keepPending(sent.id, patch);
      } else {
        where = 'local';
        boardApi.keepPending(sent.id, patch);
      }
    }
    saving.current = false;
    if (docRef.current === sent) dirty.current = false;
    if (where === 'server') {
      // the server copy is current: drop the browser backup
      try {
        localStorage.removeItem(LS(docRef.current.id));
      } catch {
        /* ignore */
      }
    }
    setSaveState(where === 'server' ? 'saved' : 'local');
  }, []);
  const dirty = useRef(false);
  const scheduleSave = useCallback(() => {
    dirty.current = true;
    setSaveState('dirty');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void flush(), 400);
  }, [flush]);
  useEffect(() => {
    const hide = () => {
      if (dirty.current) {
        boardApi.keepPending(docRef.current.id, diffDocs(savedRef.current, docRef.current));
        void flush();
      }
    };
    const vis = () => document.visibilityState === 'hidden' && hide();
    window.addEventListener('pagehide', hide);
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.removeEventListener('pagehide', hide);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [flush]);
  useEffect(
    () => () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        const p = diffDocs(savedRef.current, docRef.current);
        if (p) void boardApi.patch(docRef.current.id, p).then((ok) => !ok && boardApi.keepPending(docRef.current.id, p));
      }
    },
    [],
  );

  const snap = (): Snap => ({ doc: docRef.current, selection: selRef.current, pageId: pageRef.current });

  const put = useCallback(
    (next: BoardDoc) => {
      docRef.current = next;
      setDoc(next);
      scheduleSave();
    },
    [scheduleSave],
  );

  // a web font that arrives after text was measured: lay the board out again with the real metrics (not an undo step)
  useEffect(() => {
    const relayout = () => {
      const d = new Draft(docRef.current);
      normalize(d);
      if (diffDocs(docRef.current, d.doc)) put(d.doc);
    };
    window.addEventListener('board:fonts-changed', relayout);
    return () => window.removeEventListener('board:fonts-changed', relayout);
  }, [put]);

  /** One undoable edit. */
  const edit = useCallback(
    <R,>(fn: (d: Draft) => R): R => {
      const before = snap();
      const d = new Draft(docRef.current);
      const r = fn(d);
      normalize(d, { incremental: true });
      undoStack.current.push(before);
      if (undoStack.current.length > 200) undoStack.current.shift();
      redoStack.current = [];
      put(d.doc);
      return r;
    },
    [put],
  );

  /** Live edits during a drag: each step starts again from the drag's starting document. */
  const begin = useCallback(() => {
    tx.current = snap();
  }, []);
  const live = useCallback(
    <R,>(fn: (d: Draft) => R): R | undefined => {
      if (!tx.current) return undefined;
      const d = new Draft(tx.current.doc);
      const r = fn(d);
      normalize(d, { incremental: true, fitSets: false });
      docRef.current = d.doc;
      setDoc(d.doc);
      return r;
    },
    [],
  );
  const end = useCallback(
    (keep = true) => {
      const base = tx.current;
      tx.current = null;
      if (!base) return;
      if (!keep) {
        docRef.current = base.doc;
        setDoc(base.doc);
        return;
      }
      if (base.doc === docRef.current) return;
      undoStack.current.push(base);
      redoStack.current = [];
      scheduleSave();
    },
    [scheduleSave],
  );

  const restore = useCallback(
    (s: Snap) => {
      // comments are a conversation, not part of the design: undo and redo leave them as they are
      put({ ...s.doc, comments: docRef.current.comments });
      pageRef.current = s.pageId;
      setPageIdState(s.pageId);
      selRef.current = s.selection.filter((id) => s.doc.nodes[id]);
      setSelState(selRef.current);
      setEditingText(null);
    },
    [put],
  );
  const undo = useCallback(() => {
    const s = undoStack.current.pop();
    if (!s) return;
    redoStack.current.push(snap());
    restore(s);
  }, [restore]);
  const redo = useCallback(() => {
    const s = redoStack.current.pop();
    if (!s) return;
    undoStack.current.push(snap());
    restore(s);
  }, [restore]);

  const setPageId = useCallback(
    (id: string) => {
      cams.current[pageRef.current] = camRef.current;
      pageRef.current = id;
      setPageIdState(id);
      try {
        localStorage.setItem(`board:page:${docRef.current.id}`, id);
      } catch {
        /* private mode */
      }
      setSelection([]);
      setEditingText(null);
      const c = cams.current[id];
      if (c) setCamera(c);
      bump((x) => x + 1);
    },
    [setSelection, setCamera],
  );

  return useMemo(
    () => ({
      doc,
      docRef,
      pageId,
      pageRef,
      selection,
      selRef,
      setSelection,
      tool,
      setTool,
      editingText,
      setEditingText,
      camRef,
      setCamera,
      subscribeCamera,
      getCamera,
      cams,
      setPageId,
      edit,
      begin,
      live,
      end,
      undo,
      redo,
      saveState,
      flush,
      view,
      setView,
      layerHover,
      setLayerHover,
      canUndo: undoStack.current.length > 0,
      canRedo: redoStack.current.length > 0,
    }),
    [doc, pageId, selection, setSelection, tool, editingText, setCamera, setPageId, edit, begin, live, end, undo, redo, saveState, flush, view, setView, layerHover],
  );
}

export type Store = ReturnType<typeof useBoardStore>;

/** The camera as last drawn (at most once per screen frame). Subscribing re-renders only the caller. */
export function useCamera(st: Pick<Store, 'subscribeCamera' | 'getCamera'>): Camera {
  return useSyncExternalStore(st.subscribeCamera, st.getCamera);
}

/** One value derived from the camera (e.g. the zoom %); re-renders only when that value changes. */
export function useCameraValue<T>(st: Pick<Store, 'subscribeCamera' | 'getCamera'>, pick: (c: Camera) => T): T {
  return useSyncExternalStore(st.subscribeCamera, () => pick(st.getCamera()));
}
