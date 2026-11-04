import { useEffect, useMemo, useState } from 'react';
import { Camera, GitCompare, RotateCcw, Trash2, X } from 'lucide-react';
import { fitBox, type EditorCtx } from './actions';
import { absBox, pageOf } from './doc';
import { NodeView } from './render';
import type { BNode, BoardDoc, Box } from './types';

export interface SnapMeta {
  id: string;
  name: string;
  at: string;
  auto?: boolean;
  layers: number;
  pages: number;
}

/* ---------- storage: the local API, else this browser ---------- */

const LS = (id: string) => `board-snaps:${id}`;
type LocalSnap = SnapMeta & { doc: BoardDoc };
const local = (id: string): LocalSnap[] => {
  try {
    return JSON.parse(localStorage.getItem(LS(id)) ?? '[]');
  } catch {
    return [];
  }
};

export const snapApi = {
  async list(board: string): Promise<SnapMeta[]> {
    try {
      const r = await fetch(`/api/boards/${board}/snapshots`);
      if (r.ok) return await r.json();
    } catch {
      /* offline */
    }
    return local(board).map(({ doc: _d, ...m }) => m);
  },
  async save(doc: BoardDoc, name: string, auto = false): Promise<SnapMeta | null> {
    const body = { name, auto, doc: { ...doc, updatedAt: undefined } };
    try {
      const r = await fetch(`/api/boards/${doc.id}/snapshots`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok) return await r.json();
    } catch {
      /* offline */
    }
    const meta: SnapMeta = { id: `s-${Date.now().toString(36)}`, name, at: new Date().toISOString(), auto, layers: Object.keys(doc.nodes).length, pages: doc.pages.length };
    try {
      localStorage.setItem(LS(doc.id), JSON.stringify([{ ...meta, doc }, ...local(doc.id)].slice(0, 20)));
      return meta;
    } catch {
      return null;
    }
  },
  async get(board: string, sid: string): Promise<BoardDoc | null> {
    try {
      const r = await fetch(`/api/boards/${board}/snapshots/${sid}`);
      if (r.ok) return await r.json();
    } catch {
      /* offline */
    }
    return local(board).find((s) => s.id === sid)?.doc ?? null;
  },
  async rename(board: string, sid: string, name: string) {
    await fetch(`/api/boards/${board}/snapshots/${sid}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) }).catch(() => {});
  },
  async remove(board: string, sid: string) {
    await fetch(`/api/boards/${board}/snapshots/${sid}`, { method: 'DELETE' }).catch(() => {});
    try {
      localStorage.setItem(LS(board), JSON.stringify(local(board).filter((s) => s.id !== sid)));
    } catch {
      /* ignore */
    }
  },
};

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------- panel ---------- */

export function HistoryPanel({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const board = st.doc.id;
  const [list, setList] = useState<SnapMeta[] | null>(null);
  const [name, setName] = useState('');
  const [compare, setCompare] = useState<{ meta: SnapMeta; doc: BoardDoc } | null>(null);
  const [showAuto, setShowAuto] = useState(true);
  const load = () => void snapApi.list(board).then(setList);
  useEffect(load, [board]);

  const save = async () => {
    const meta = await snapApi.save(st.docRef.current, name.trim() || `Snapshot · ${when(new Date().toISOString())}`);
    setName('');
    ctx.toast(meta ? 'Snapshot saved' : 'Couldn’t save the snapshot');
    load();
  };
  const restore = async (m: SnapMeta) => {
    const doc = await snapApi.get(board, m.id);
    if (!doc) return ctx.toast('That snapshot is missing');
    // keep a way back: snapshot what's here now first
    await snapApi.save(st.docRef.current, `Before restoring “${m.name}”`, true);
    st.edit((d) => {
      d.doc.pages = doc.pages.map((p) => ({ ...p, children: [...p.children] }));
      d.doc.nodes = JSON.parse(JSON.stringify(doc.nodes));
      d.doc.colorStyles = doc.colorStyles;
      d.doc.comments = doc.comments;
      d.doc.grid = doc.grid;
    });
    st.setPageId(doc.pages[0].id);
    ctx.toast(`Restored “${m.name}” — ⌘Z undoes it`);
    load();
  };
  const open = async (m: SnapMeta) => {
    const doc = await snapApi.get(board, m.id);
    if (doc) setCompare({ meta: m, doc });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b p-3" style={{ borderColor: '#444' }}>
        <div className="mb-2 text-[12px] font-semibold">Snapshots</div>
        <div className="flex gap-1.5">
          <input
            className="h-8 min-w-0 flex-1 rounded-[6px] border border-transparent bg-[#383838] px-2 text-[12px] text-white outline-none focus:border-[#0D99FF]"
            placeholder="Name this version"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') void save();
            }}
          />
          <button className="flex h-8 items-center gap-1 rounded-[6px] bg-[#0D99FF] px-2.5 text-[11.5px] font-medium" onClick={() => void save()} title="Save snapshot (⌥⌘S)">
            <Camera size={13} /> Save
          </button>
        </div>
        <label className="mt-2 flex items-center gap-1.5 text-[11px] text-[#b3b3b3]">
          <input type="checkbox" checked={showAuto} onChange={(e) => setShowAuto(e.target.checked)} /> Show automatic snapshots
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {list === null && <div className="px-4 py-2 text-[11px] text-[#8c8c8c]">Loading…</div>}
        {list?.length === 0 && <div className="px-4 py-2 text-[11px] leading-relaxed text-[#8c8c8c]">No snapshots yet. Board also saves one automatically when you open the file, so there's always a version to go back to.</div>}
        {list
          ?.filter((m) => showAuto || !m.auto)
          .map((m) => (
            <div key={m.id} className="group flex items-start gap-2 px-3 py-2 hover:bg-[#333]">
              <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: m.auto ? '#666' : '#0D99FF' }} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px]" style={{ color: m.auto ? '#b3b3b3' : '#fff' }}>
                  {m.name}
                </div>
                <div className="text-[10.5px] text-[#8c8c8c]">
                  {when(m.at)} · {m.layers} layers{m.auto ? ' · auto' : ''}
                </div>
              </div>
              <div className="flex shrink-0 gap-0.5 opacity-0 group-hover:opacity-100">
                <button className="grid size-6 place-items-center rounded text-[#b3b3b3] hover:bg-[#444] hover:text-white" title="Compare with now" onClick={() => void open(m)}>
                  <GitCompare size={13} />
                </button>
                <button className="grid size-6 place-items-center rounded text-[#b3b3b3] hover:bg-[#444] hover:text-white" title="Restore this version" onClick={() => void restore(m)}>
                  <RotateCcw size={13} />
                </button>
                <button
                  className="grid size-6 place-items-center rounded text-[#b3b3b3] hover:bg-[#444] hover:text-white"
                  title="Delete snapshot"
                  onClick={async () => {
                    await snapApi.remove(board, m.id);
                    load();
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
      </div>
      {compare && <CompareView ctx={ctx} before={compare.doc} label={compare.meta.name} close={() => setCompare(null)} />}
    </div>
  );
}

/* ---------- compare ---------- */

type Change = { id: string; kind: 'added' | 'removed' | 'changed'; name: string; what: string[] };

const KEYS: (keyof BNode)[] = ['x', 'y', 'w', 'h', 'rotation', 'visible', 'opacity', 'fills', 'strokes', 'strokeWeight', 'radius', 'radii', 'effects', 'layout', 'gap', 'pad', 'mainAlign', 'crossAlign', 'sizeH', 'sizeV', 'text', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textAlign', 'name', 'parent', 'children'];
const LABEL: Partial<Record<keyof BNode, string>> = { x: 'position', y: 'position', w: 'size', h: 'size', fills: 'fill', strokes: 'stroke', strokeWeight: 'stroke', pad: 'padding', gap: 'gap', text: 'text', fontSize: 'type', fontFamily: 'type', fontWeight: 'type', lineHeight: 'type', letterSpacing: 'type', children: 'layers inside', parent: 'moved to another frame', layout: 'auto layout', mainAlign: 'alignment', crossAlign: 'alignment', sizeH: 'resizing', sizeV: 'resizing', radius: 'corner radius', radii: 'corner radius', effects: 'effects' };

export function diffDocs(before: BoardDoc, after: BoardDoc, page: string): Change[] {
  const out: Change[] = [];
  const onPage = (d: BoardDoc, id: string) => pageOf(d, id) === page;
  for (const [id, n] of Object.entries(after.nodes)) {
    if (!onPage(after, id) || n.mainRef) continue;
    const old = before.nodes[id];
    if (!old) {
      // only the outermost new layer: its children are part of the same addition
      if (before.nodes[n.parent] || before.pages.some((p) => p.id === n.parent)) out.push({ id, kind: 'added', name: n.name, what: [] });
      continue;
    }
    // layout settles to fractions of a pixel: anything under half a pixel isn't a change you made
    const same = (a: unknown, b: unknown) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.5 : JSON.stringify(a ?? null) === JSON.stringify(b ?? null));
    const what = [...new Set(KEYS.filter((k) => !same(old[k], n[k])).map((k) => LABEL[k] ?? String(k)))];
    // a change in the children list alone is usually the side effect of an add/remove inside
    if (what.length && !(what.length === 1 && what[0] === 'layers inside')) out.push({ id, kind: 'changed', name: n.name, what });
  }
  for (const [id, n] of Object.entries(before.nodes)) if (!after.nodes[id] && onPage(before, id) && !n.mainRef && (after.nodes[n.parent] || after.pages.some((p) => p.id === n.parent))) out.push({ id, kind: 'removed', name: n.name, what: [] });
  return out;
}

const KIND_COLOR = { added: '#14AE5C', removed: '#F24822', changed: '#F59E0B' };

function PageRender({ doc, page, view, w, h, marks }: { doc: BoardDoc; page: string; view: Box; w: number; h: number; marks: { box: Box; color: string }[] }) {
  const p = doc.pages.find((x) => x.id === page);
  const k = Math.min(w / Math.max(1, view.w), h / Math.max(1, view.h));
  const ox = (w - view.w * k) / 2 - view.x * k;
  const oy = (h - view.h * k) / 2 - view.y * k;
  return (
    <div className="relative overflow-hidden" style={{ width: w, height: h, background: p?.bg ?? '#F5F5F5' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${ox}px, ${oy}px) scale(${k})` }}>
        {p?.children.map((id) => (
          <NodeView key={id} id={id} doc={doc} />
        ))}
      </div>
      {marks.map((m, i) => (
        <div key={i} className="pointer-events-none absolute" style={{ left: m.box.x * k + ox - 2, top: m.box.y * k + oy - 2, width: m.box.w * k + 4, height: m.box.h * k + 4, border: `2px solid ${m.color}`, borderRadius: 3 }} />
      ))}
    </div>
  );
}

export function CompareView({ ctx, before, label, close }: { ctx: EditorCtx; before: BoardDoc; label: string; close: () => void }) {
  const st = ctx.store;
  const after = st.doc;
  const pages = after.pages.filter((p) => before.pages.some((b) => b.id === p.id));
  const [page, setPage] = useState(pages.find((p) => p.id === st.pageId)?.id ?? pages[0]?.id ?? after.pages[0].id);
  const [mode, setMode] = useState<'side' | 'overlay'>('side');
  const [mix, setMix] = useState(50);
  const [focus, setFocus] = useState<string | null>(null);
  const changes = useMemo(() => diffDocs(before, after, page), [before, after, page]);
  const bounds = (d: BoardDoc) => {
    const ids = d.pages.find((p) => p.id === page)?.children ?? [];
    const bs = ids.filter((i) => d.nodes[i]).map((i) => absBox(d, i));
    return bs.length ? bs : [{ x: 0, y: 0, w: 100, h: 100 }];
  };
  const all = [...bounds(before), ...bounds(after)];
  const fx = focus ? (after.nodes[focus] ? absBox(after, focus) : before.nodes[focus] ? absBox(before, focus) : null) : null;
  const view: Box = fx
    ? { x: fx.x - 80, y: fx.y - 80, w: fx.w + 160, h: fx.h + 160 }
    : (() => {
        const x1 = Math.min(...all.map((b) => b.x));
        const y1 = Math.min(...all.map((b) => b.y));
        const x2 = Math.max(...all.map((b) => b.x + b.w));
        const y2 = Math.max(...all.map((b) => b.y + b.h));
        return { x: x1 - 40, y: y1 - 40, w: x2 - x1 + 80, h: y2 - y1 + 80 };
      })();
  const marksFor = (d: BoardDoc, side: 'before' | 'after') =>
    changes
      .filter((c) => (side === 'before' ? c.kind !== 'added' : c.kind !== 'removed') && d.nodes[c.id])
      .map((c) => ({ box: absBox(d, c.id), color: focus === c.id ? '#0D99FF' : KIND_COLOR[c.kind] }));
  const W = Math.max(400, window.innerWidth - 360 - 48);
  const H = window.innerHeight - 120;
  const half = mode === 'side' ? (W - 12) / 2 : W;

  return (
    <div data-board-modal className="fixed inset-0 z-[90] flex flex-col bg-[#1E1E1E] text-white">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[#383838] px-4">
        <span className="text-[13px] font-semibold">Compare</span>
        <span className="text-[12px] text-[#9a9a9a]">
          “{label}” → now
        </span>
        <select className="h-8 rounded-md bg-[#2c2c2c] px-2 text-[12px]" value={page} onChange={(e) => (setPage(e.target.value), setFocus(null))}>
          {pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <div className="flex rounded-md bg-[#2c2c2c] p-0.5">
          {(['side', 'overlay'] as const).map((m) => (
            <button key={m} className="h-7 rounded px-3 text-[12px]" style={{ background: mode === m ? '#444' : undefined }} onClick={() => setMode(m)}>
              {m === 'side' ? 'Side by side' : 'Overlay'}
            </button>
          ))}
        </div>
        {mode === 'overlay' && (
          <label className="flex items-center gap-2 text-[11.5px] text-[#b3b3b3]">
            Before
            <input type="range" min={0} max={100} value={mix} onChange={(e) => setMix(+e.target.value)} />
            Now
          </label>
        )}
        {focus && (
          <button className="text-[12px] text-[#7CC4FF]" onClick={() => setFocus(null)}>
            Show whole page
          </button>
        )}
        <button className="ml-auto grid size-8 place-items-center rounded-md hover:bg-[#383838]" onClick={close} aria-label="Close">
          <X size={16} />
        </button>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 items-start gap-3 p-6">
          {mode === 'side' ? (
            <>
              <div>
                <div className="mb-1.5 text-[11px] uppercase tracking-wider text-[#8c8c8c]">Before · {label}</div>
                <PageRender doc={before} page={page} view={view} w={half} h={H - 30} marks={marksFor(before, 'before')} />
              </div>
              <div>
                <div className="mb-1.5 text-[11px] uppercase tracking-wider text-[#8c8c8c]">Now</div>
                <PageRender doc={after} page={page} view={view} w={half} h={H - 30} marks={marksFor(after, 'after')} />
              </div>
            </>
          ) : (
            <div className="relative" style={{ width: W, height: H - 30 }}>
              <div className="absolute inset-0">
                <PageRender doc={before} page={page} view={view} w={W} h={H - 30} marks={[]} />
              </div>
              <div className="absolute inset-0" style={{ opacity: mix / 100 }}>
                <PageRender doc={after} page={page} view={view} w={W} h={H - 30} marks={marksFor(after, 'after')} />
              </div>
            </div>
          )}
        </div>
        <aside className="w-[340px] shrink-0 overflow-y-auto border-l border-[#383838] p-4">
          <div className="mb-3 text-[12px] font-semibold">
            {changes.length} change{changes.length === 1 ? '' : 's'} on this page
          </div>
          {changes.length === 0 && <div className="text-[12px] text-[#8c8c8c]">Nothing changed here since this snapshot.</div>}
          {(['changed', 'added', 'removed'] as const).map((k) => {
            const list = changes.filter((c) => c.kind === k);
            if (!list.length) return null;
            return (
              <div key={k} className="mb-4">
                <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: KIND_COLOR[k] }}>
                  {k} <span className="text-[#8c8c8c]">{list.length}</span>
                </div>
                {list.map((c) => (
                  <button key={c.id} className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-[#2c2c2c]" style={{ background: focus === c.id ? '#2F3B4E' : undefined }} onClick={() => setFocus(focus === c.id ? null : c.id)}>
                    <div className="truncate text-[12px]">{c.name}</div>
                    {c.what.length > 0 && <div className="text-[11px] text-[#9a9a9a]">{c.what.join(', ')}</div>}
                  </button>
                ))}
              </div>
            );
          })}
          {focus && after.nodes[focus] && (
            <button
              className="mt-2 h-8 w-full rounded-md bg-[#0D99FF] text-[12px] font-medium"
              onClick={() => {
                const id = focus;
                close();
                if (st.pageRef.current !== page) st.setPageId(page);
                st.setSelection([id]);
                setTimeout(() => fitBox(ctx, absBox(st.docRef.current, id), 2), 0);
              }}
            >
              Go to this layer
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
