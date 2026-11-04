import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { api } from '../lib/api';
import { Preview } from '../components/Preview';
import { PREMIUM, type Combo } from '../styles/Combos';
import type { IconEntry, LibraryItem, Variation } from '../types';
import type { EditorCtx } from './actions';
import { absPos, setProps, uid } from './doc';
import { allIconNames, iconNode, iconSvg, placeNodes, variationToNodes } from './playbook';
import { C } from './ui';
import { isFrameish } from './types';

let libraryCache: LibraryItem[] | null = null;
let iconCache: IconEntry[] | null = null;

/** Where a Playbook insert lands: inside the selected frame, else the middle of the view. */
function target(ctx: EditorCtx, w: number, h: number, at?: { x: number; y: number }) {
  const st = ctx.store;
  const doc = st.docRef.current;
  if (at) {
    return { parent: st.pageRef.current, x: at.x - w / 2, y: at.y - h / 2 };
  }
  const frame = st.selRef.current.map((s) => doc.nodes[s]).find((n) => n && isFrameish(n) && n.type !== 'INSTANCE' && !n.mainRef);
  if (frame) return { parent: frame.id, x: frame.layout === 'NONE' ? Math.max(0, (frame.w - w) / 2) : 0, y: frame.layout === 'NONE' ? Math.max(0, (frame.h - h) / 2) : 0 };
  const cam = st.camRef.current;
  const vp = ctx.viewport();
  return { parent: st.pageRef.current, x: (vp.w / 2 - cam.x) / cam.zoom - w / 2, y: (vp.h / 2 - cam.y) / cam.zoom - h / 2 };
}

export async function insertVariation(ctx: EditorCtx, item: LibraryItem, v: Variation, at?: { x: number; y: number }) {
  ctx.toast(`Adding ${item.name}…`);
  try {
    const nodes = await variationToNodes(v, `${item.name} / ${v.label}`);
    const t = target(ctx, nodes[0].w, nodes[0].h, at);
    const parentAbs = ctx.store.docRef.current.nodes[t.parent] ? absPos(ctx.store.docRef.current, t.parent) : { x: 0, y: 0 };
    const id = ctx.store.edit((d) => placeNodes(d, nodes, t.parent, t.x - (at ? parentAbs.x : 0), t.y - (at ? parentAbs.y : 0)));
    ctx.store.setSelection([id]);
    ctx.toast(`${item.name} added — ${nodes.length} layers with auto layout`);
  } catch (e) {
    ctx.toast(`Couldn’t add it: ${(e as Error).message}`);
  }
}

export function insertIcon(ctx: EditorCtx, name: string, at?: { x: number; y: number }) {
  const t = target(ctx, 24, 24, at);
  const id = ctx.store.edit((d) => iconNode(d, name, t.parent, t.x, t.y));
  if (id) ctx.store.setSelection([id]);
}

export function PlaybookPanel({ ctx }: { ctx: EditorCtx }) {
  const [tab, setTab] = useState<'components' | 'icons' | 'colours'>('components');
  const [q, setQ] = useState('');
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex gap-1 px-2 pt-2">
        {(['components', 'icons', 'colours'] as const).map((t) => (
          <button key={t} className="h-7 flex-1 rounded-[5px] text-[11px] font-medium capitalize" style={{ background: tab === t ? '#383838' : undefined, color: tab === t ? '#fff' : C.sub }} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab !== 'colours' && (
        <div className="p-2">
          <label className="flex h-7 items-center gap-2 rounded-[5px] bg-[#383838] px-2">
            <Search size={12} className="text-[#8c8c8c]" />
            <input className="w-full bg-transparent text-[11px] text-white outline-none placeholder:text-[#8c8c8c]" placeholder={tab === 'icons' ? 'Search 2,000+ icons' : 'Search the Library'} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
          </label>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        {tab === 'components' && <Components ctx={ctx} q={q} />}
        {tab === 'icons' && <Icons ctx={ctx} q={q} />}
        {tab === 'colours' && <Colours ctx={ctx} />}
      </div>
    </div>
  );
}

function Components({ ctx, q }: { ctx: EditorCtx; q: string }) {
  const [items, setItems] = useState<LibraryItem[] | null>(libraryCache);
  const [open, setOpen] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (libraryCache) return;
    api
      .library()
      .then((l) => {
        libraryCache = l;
        setItems(l);
      })
      .catch(() => setFailed(true));
  }, []);
  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    return (items ?? []).filter((i) => !s || i.name.toLowerCase().includes(s) || i.category.includes(s) || i.useCases.some((u) => u.includes(s)));
  }, [items, q]);
  if (failed) return <div className="px-2 py-2 text-[11px] text-[#8c8c8c]">The Library needs the local API (npm run dev).</div>;
  if (!items) return <div className="px-2 py-2 text-[11px] text-[#8c8c8c]">Loading the Library…</div>;
  const cats = [...new Set(list.map((i) => i.category))];
  return (
    <>
      <div className="px-2 pb-2 text-[10.5px] leading-snug text-[#8c8c8c]">Click or drag a variation onto the canvas — it arrives as real layers with auto layout.</div>
      {cats.map((cat) => (
        <div key={cat} className="mb-2">
          <div className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#8c8c8c]">{cat}</div>
          {list
            .filter((i) => i.category === cat)
            .map((i) => (
              <div key={i.id}>
                <button className="flex h-8 w-full items-center gap-1.5 rounded-[5px] px-2 text-left text-[12px] hover:bg-[#383838]" onClick={() => setOpen(open === i.id ? null : i.id)}>
                  {open === i.id ? <ChevronDown size={12} className="text-[#8c8c8c]" /> : <ChevronRight size={12} className="text-[#8c8c8c]" />}
                  <span className="truncate">{i.name}</span>
                  <span className="ml-auto text-[10.5px] text-[#8c8c8c]">{i.variations.length}</span>
                </button>
                {open === i.id && (
                  <div className="grid grid-cols-1 gap-1.5 py-1 pl-4">
                    {i.variations.map((v) => (
                      <button
                        key={v.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/x-board-variation', JSON.stringify({ item: i.id, variation: v.id }));
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onClick={() => void insertVariation(ctx, i, v)}
                        className="overflow-hidden rounded-md bg-[#1e1e1e] text-left ring-1 ring-transparent hover:ring-[#0D99FF]"
                        title={v.notes ?? v.label}
                      >
                        <div className="pointer-events-none bg-[#f5f5f5]">
                          <Preview variation={v} eye={false} grid={0} height={96} bare />
                        </div>
                        <div className="flex items-center gap-1.5 px-2 py-1.5 text-[11px]">
                          <span className="truncate">{v.label}</span>
                          <span className="ml-auto rounded bg-[#383838] px-1 text-[9.5px] uppercase text-[#b3b3b3]">{v.platform}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      ))}
    </>
  );
}

function Icons({ ctx, q }: { ctx: EditorCtx; q: string }) {
  const [entries, setEntries] = useState<IconEntry[] | null>(iconCache);
  useEffect(() => {
    if (iconCache) return;
    api
      .icons()
      .then((l) => {
        iconCache = l;
        setEntries(l);
      })
      .catch(() => setEntries([]));
  }, []);
  const names = useMemo(() => {
    const s = q.toLowerCase().trim();
    const catalogue = entries ?? [];
    if (!s) {
      // the hand-picked essentials first, then everything else
      const ess = catalogue.filter((e) => e.essential).map((e) => e.name);
      return [...ess, ...allIconNames().filter((n) => !ess.includes(n))].slice(0, 240);
    }
    const hit = new Set(catalogue.filter((e) => e.name.toLowerCase().includes(s) || e.tags?.some((t) => t.includes(s)) || e.useCases.some((u) => u.includes(s))).map((e) => e.name));
    for (const n of allIconNames()) if (n.toLowerCase().includes(s)) hit.add(n);
    return [...hit].slice(0, 240);
  }, [entries, q]);
  return (
    <div className="grid grid-cols-6 gap-1">
      {names.map((n) => {
        const svg = iconSvg(n, 1.75);
        if (!svg) return null;
        return (
          <button
            key={n}
            title={`${n} — click or drag`}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-board-icon', n);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onClick={() => insertIcon(ctx, n)}
            className="grid aspect-square place-items-center rounded-[5px] text-[#e6e6e6] hover:bg-[#383838] [&_svg]:size-[18px]"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        );
      })}
      {!names.length && <div className="col-span-6 px-1 py-2 text-[11px] text-[#8c8c8c]">No icons match.</div>}
    </div>
  );
}

function Colours({ ctx }: { ctx: EditorCtx }) {
  const st = ctx.store;
  const [saved, setSaved] = useState<Combo[]>([]);
  useEffect(() => {
    fetch('/api/combos')
      .then((r) => (r.ok ? r.json() : []))
      .then((l: Combo[]) => setSaved(Array.isArray(l) ? l : []))
      .catch(() => {});
  }, []);
  const apply = (hex: string) => {
    const ids = st.selRef.current;
    if (!ids.length) {
      void navigator.clipboard?.writeText(hex).catch(() => {});
      return ctx.toast(`${hex} copied — select a layer to apply it`);
    }
    st.edit((d) =>
      ids.forEach((id) => {
        const n = d.get(id)!;
        const fills = n.fills.length ? n.fills.map((f, i) => (i === n.fills.length - 1 ? { ...f, type: 'SOLID' as const, color: hex } : f)) : [{ id: uid(), type: 'SOLID' as const, color: hex, opacity: 1, visible: true }];
        setProps(d, id, { fills });
      }),
    );
  };
  const addStyles = (c: Combo) => {
    st.edit((d) => {
      d.doc.colorStyles = [...(d.doc.colorStyles ?? []), ...c.colors.map((s) => ({ id: uid(), name: `${c.name.split(' · ')[0]} / ${s.name}`, color: s.hex.toUpperCase() }))];
    });
    ctx.toast('Added as colour styles — they appear under every fill');
  };
  return (
    <div className="flex flex-col gap-2 pt-2">
      <div className="px-1 text-[10.5px] leading-snug text-[#8c8c8c]">From Styles › Colour combinations. Click a swatch to fill the selection; add a set as colour styles.</div>
      {[...PREMIUM, ...saved].map((c) => (
        <div key={c.id} className="rounded-md bg-[#232323] p-2">
          <div className="mb-1.5 truncate text-[11px] text-[#e6e6e6]">{c.name}</div>
          <div className="flex gap-1">
            {c.colors.map((s, i) => (
              <button key={s.hex + i} className="h-8 rounded-[4px] ring-1 ring-white/10 hover:ring-[#0D99FF]" style={{ background: s.hex, flex: i === 0 ? 3 : i === 1 ? 2 : 1 }} title={`${s.name} ${s.hex}`} onClick={() => apply(s.hex.toUpperCase())} />
            ))}
          </div>
          <button className="mt-1.5 text-[10.5px] text-[#9a9a9a] hover:text-white" onClick={() => addStyles(c)}>
            + Add as colour styles
          </button>
        </div>
      ))}
    </div>
  );
}
