import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { fitBox, type EditorCtx } from './actions';
import { absBox, pageOf, setProps } from './doc';
import { gridOf, onGrid } from './spacing';
import { HexField, Swatch } from './ui';
import { isFrameish, type BNode } from './types';

type Mode = 'text' | 'colour' | 'font' | 'spacing';

/** ⌘F — find and replace text, colours, fonts and spacing across the page or the whole file. */
export function FindReplace({ ctx, close }: { ctx: EditorCtx; close: () => void }) {
  const st = ctx.store;
  const doc = st.doc;
  const [mode, setMode] = useState<Mode>('text');
  const [scope, setScope] = useState<'page' | 'file'>('page');
  const nodes = useMemo(() => Object.values(doc.nodes).filter((n) => !n.mainRef && (scope === 'file' || pageOf(doc, n.id) === st.pageId)), [doc, scope, st.pageId]);

  const show = (id: string) => {
    if (pageOf(st.docRef.current, id) !== st.pageRef.current) st.setPageId(pageOf(st.docRef.current, id));
    st.setSelection([id]);
    setTimeout(() => fitBox(ctx, absBox(st.docRef.current, id), 2), 0);
  };

  return (
    <div className="absolute right-3 top-3 z-40 flex max-h-[calc(100%-90px)] w-[340px] flex-col overflow-hidden rounded-xl bg-[#1E1E1E] text-white shadow-2xl ring-1 ring-black/40" onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex h-11 shrink-0 items-center gap-1 border-b border-[#383838] px-2">
        {(['text', 'colour', 'font', 'spacing'] as const).map((m) => (
          <button key={m} className="h-7 rounded-[5px] px-2 text-[11.5px] font-medium capitalize" style={{ background: mode === m ? '#383838' : undefined, color: mode === m ? '#fff' : '#9a9a9a' }} onClick={() => setMode(m)}>
            {m}
          </button>
        ))}
        <select className="ml-auto h-7 rounded-[5px] bg-[#2c2c2c] px-1.5 text-[11px] text-white" value={scope} onChange={(e) => setScope(e.target.value as 'page' | 'file')} onKeyDown={(e) => e.stopPropagation()}>
          <option value="page">This page</option>
          <option value="file">Whole file</option>
        </select>
        <button className="grid size-7 place-items-center rounded-md hover:bg-[#383838]" onClick={close} aria-label="Close">
          <X size={14} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {mode === 'text' && <TextMode ctx={ctx} nodes={nodes} show={show} />}
        {mode === 'colour' && <ColourMode ctx={ctx} nodes={nodes} />}
        {mode === 'font' && <FontMode ctx={ctx} nodes={nodes} />}
        {mode === 'spacing' && <SpacingMode ctx={ctx} nodes={nodes} />}
      </div>
    </div>
  );
}

const field = 'h-8 w-full rounded-[6px] border border-transparent bg-[#2c2c2c] px-2 text-[12px] text-white outline-none focus:border-[#0D99FF]';
const stop = (e: React.KeyboardEvent) => e.stopPropagation();
const Btn = ({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button disabled={disabled} className="h-8 rounded-[6px] bg-[#0D99FF] px-3 text-[12px] font-medium disabled:opacity-40" onClick={onClick}>
    {children}
  </button>
);

function TextMode({ ctx, nodes, show }: { ctx: EditorCtx; nodes: BNode[]; show: (id: string) => void }) {
  const [q, setQ] = useState('');
  const [r, setR] = useState('');
  const [caseOn, setCase] = useState(false);
  const [layers, setLayers] = useState(false);
  const re = useMemo(() => (q ? new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), caseOn ? 'g' : 'gi') : null), [q, caseOn]);
  const hits = re ? nodes.filter((n) => (layers ? re.test(n.name) : n.type === 'TEXT' && re.test(n.text ?? '')) && ((re.lastIndex = 0), true)) : [];
  const replaceAll = () => {
    if (!re) return;
    ctx.store.edit((d) =>
      hits.forEach((n) => {
        re.lastIndex = 0;
        if (layers) d.mut(n.id).name = n.name.replace(re, r);
        else setProps(d, n.id, { text: (n.text ?? '').replace(re, r) });
      }),
    );
    ctx.toast(`Replaced in ${hits.length} layer${hits.length === 1 ? '' : 's'}`);
  };
  return (
    <div className="flex flex-col gap-2">
      <input autoFocus className={field} placeholder={layers ? 'Find in layer names' : 'Find text'} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={stop} />
      <div className="flex gap-2">
        <input className={field} placeholder="Replace with" value={r} onChange={(e) => setR(e.target.value)} onKeyDown={stop} />
        <Btn onClick={replaceAll} disabled={!hits.length}>
          Replace {hits.length || ''}
        </Btn>
      </div>
      <div className="flex gap-3 text-[11px] text-[#b3b3b3]">
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={caseOn} onChange={(e) => setCase(e.target.checked)} /> Match case
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={layers} onChange={(e) => setLayers(e.target.checked)} /> Layer names
        </label>
      </div>
      {q && <div className="text-[11px] text-[#8c8c8c]">{hits.length} match{hits.length === 1 ? '' : 'es'}</div>}
      {hits.slice(0, 80).map((n) => (
        <button key={n.id} className="rounded-[6px] px-2 py-1.5 text-left hover:bg-[#2c2c2c]" onClick={() => show(n.id)}>
          <div className="truncate text-[11px] text-[#9a9a9a]">{n.name}</div>
          <div className="line-clamp-2 text-[12px]">{layers ? n.name : n.text}</div>
        </button>
      ))}
    </div>
  );
}

function ColourMode({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const colours = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of nodes) for (const p of [...n.fills, ...n.strokes]) if (p.visible && p.type !== 'IMAGE' && p.type !== 'VIDEO') m.set(p.color.toUpperCase(), (m.get(p.color.toUpperCase()) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [nodes]);
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState('#0D99FF');
  const apply = () => {
    if (!from) return;
    let count = 0;
    ctx.store.edit((d) =>
      nodes.forEach((n) => {
        const swap = (ps: BNode['fills']) => ps.map((p) => (p.color.toUpperCase() === from ? (count++, { ...p, color: to }) : p));
        if ([...n.fills, ...n.strokes].some((p) => p.color.toUpperCase() === from)) setProps(d, n.id, { fills: swap(n.fills), strokes: swap(n.strokes) });
      }),
    );
    ctx.toast(`${from} → ${to} in ${count} place${count === 1 ? '' : 's'}`);
    setFrom(to.toUpperCase());
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] text-[#9a9a9a]">Pick a colour to replace everywhere it's used</div>
      <div className="grid grid-cols-2 gap-1">
        {colours.map(([c, n]) => (
          <button key={c} className="flex h-8 items-center gap-2 rounded-[6px] px-2 text-left text-[11.5px] hover:bg-[#2c2c2c]" style={{ background: from === c ? '#2F3B4E' : undefined }} onClick={() => setFrom(c)}>
            <span className="size-4 rounded-[3px] border border-white/15" style={{ background: c }} />
            {c}
            <span className="ml-auto text-[#8c8c8c]">×{n}</span>
          </button>
        ))}
      </div>
      {from && (
        <div className="flex items-center gap-2 border-t border-[#383838] pt-2">
          <span className="size-5 rounded-[4px] border border-white/15" style={{ background: from }} />→
          <div className="flex h-8 flex-1 items-center gap-2 rounded-[6px] bg-[#2c2c2c] px-2">
            <Swatch color={to} onPick={setTo} />
            <HexField color={to} onChange={setTo} />
          </div>
          <Btn onClick={apply}>Replace</Btn>
        </div>
      )}
    </div>
  );
}

function FontMode({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const texts = nodes.filter((n) => n.type === 'TEXT');
  const fams = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of texts) {
      const k = `${n.fontFamily ?? 'Inter'}|${n.fontWeight ?? 400}|${n.fontSize ?? 16}`;
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [texts]);
  const [from, setFrom] = useState<string | null>(null);
  const [fam, setFam] = useState('');
  const [weight, setWeight] = useState('');
  const [size, setSize] = useState('');
  const apply = () => {
    if (!from) return;
    const [f, w, s] = from.split('|');
    const hit = texts.filter((n) => (n.fontFamily ?? 'Inter') === f && String(n.fontWeight ?? 400) === w && String(n.fontSize ?? 16) === s);
    ctx.store.edit((d) => hit.forEach((n) => setProps(d, n.id, { ...(fam ? { fontFamily: fam } : {}), ...(weight ? { fontWeight: +weight } : {}), ...(size ? { fontSize: +size } : {}) })));
    ctx.toast(`Updated ${hit.length} text layer${hit.length === 1 ? '' : 's'}`);
    setFrom(null);
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] text-[#9a9a9a]">Every text style in use — pick one to change it everywhere</div>
      {fams.map(([k, n]) => {
        const [f, w, s] = k.split('|');
        return (
          <button key={k} className="flex h-8 items-center gap-2 rounded-[6px] px-2 text-left text-[12px] hover:bg-[#2c2c2c]" style={{ background: from === k ? '#2F3B4E' : undefined }} onClick={() => (setFrom(k), setFam(f), setWeight(w), setSize(s))}>
            <span style={{ fontFamily: f, fontWeight: +w }}>{f}</span>
            <span className="text-[#9a9a9a]">
              {w} · {s}px
            </span>
            <span className="ml-auto text-[#8c8c8c]">×{n}</span>
          </button>
        );
      })}
      {from && (
        <div className="grid grid-cols-[1fr_64px_56px] gap-1.5 border-t border-[#383838] pt-2">
          <input className={field} value={fam} onChange={(e) => setFam(e.target.value)} onKeyDown={stop} placeholder="Family" />
          <input className={field} value={weight} onChange={(e) => setWeight(e.target.value)} onKeyDown={stop} placeholder="Weight" />
          <input className={field} value={size} onChange={(e) => setSize(e.target.value)} onKeyDown={stop} placeholder="Size" />
          <div className="col-span-3 flex justify-end">
            <Btn onClick={apply}>Replace all</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

/** "Change every 15 to 16" — gaps and paddings in auto layout across the page or file. */
function SpacingMode({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  const base = gridOf(ctx.store.doc).base;
  const al = nodes.filter((n) => isFrameish(n) && n.layout !== 'NONE');
  const values = useMemo(() => {
    const m = new Map<number, number>();
    for (const n of al) for (const v of [n.gap, ...n.pad, ...(n.rowGap !== undefined ? [n.rowGap] : [])]) if (v > 0) m.set(v, (m.get(v) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [al]);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState('');
  const apply = () => {
    const t = parseFloat(to);
    if (from === null || isNaN(t)) return;
    let count = 0;
    ctx.store.edit((d) =>
      al.forEach((n) => {
        const patch: Partial<BNode> = {};
        if (n.gap === from) (patch.gap = t), count++;
        if (n.rowGap === from) (patch.rowGap = t), count++;
        if (n.pad.includes(from)) (patch.pad = n.pad.map((p) => (p === from ? (count++, t) : p)) as BNode['pad']);
        if (Object.keys(patch).length) setProps(d, n.id, patch);
      }),
    );
    ctx.toast(`${from} → ${t} in ${count} place${count === 1 ? '' : 's'}`);
    setFrom(null);
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] text-[#9a9a9a]">Gaps and paddings in auto layout. Amber ones are off the {base}px grid.</div>
      <div className="flex flex-wrap gap-1">
        {values.map(([v, n]) => (
          <button key={v} className="h-7 rounded-[6px] px-2 text-[12px] tabular-nums" style={{ background: from === v ? '#0D99FF' : onGrid(v, base) ? 'rgba(20,174,92,0.18)' : 'rgba(245,158,11,0.2)', color: from === v ? '#fff' : onGrid(v, base) ? '#7BE0A6' : '#FBC56B' }} onClick={() => (setFrom(v), setTo(String(Math.round(v / base) * base)))}>
            {v} <span className="opacity-60">×{n}</span>
          </button>
        ))}
        {!values.length && <div className="text-[11px] text-[#8c8c8c]">No auto layout spacing here yet.</div>}
      </div>
      {from !== null && (
        <div className="flex items-center gap-2 border-t border-[#383838] pt-2 text-[12px]">
          <span className="tabular-nums">{from}</span>→
          <input className={field} value={to} onChange={(e) => setTo(e.target.value)} onKeyDown={stop} />
          <Btn onClick={apply}>Replace</Btn>
        </div>
      )}
    </div>
  );
}
