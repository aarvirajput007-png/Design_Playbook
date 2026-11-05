/**
 * #/illustrations/families — the team's illustration families. Each family shares one style,
 * written by Noor as a style sheet; every piece is editable SVG that copies straight into the
 * Board or Figma as vector layers. The owner queues requests (references + what it's for) and
 * can move a piece from one family to another.
 */
import { useEffect, useId, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Download, ImagePlus, Plus, Shapes, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { Toolbar } from '../components/Toolbar';
import { Modal } from '../studio/ui';
import { Avatar } from '../studio/Avatar';
import { TeamFaces } from '../board/MadeBy';
import { familyFile, type IllusFamilies, type IllusFamily, type IllusItem } from './familyTypes';

const FOR = ['Finance app', 'News & TV app', 'Kids learning app', 'Commerce app', 'Internal tool'];

function useFamilies() {
  const [data, setData] = useState<IllusFamilies | null>(null);
  useEffect(() => {
    const load = () => api.illusFamilies().then(setData).catch(() => setData({ families: [], items: [], requests: [] }));
    load();
    // the team writes families outside the app: pick them up when the window regains focus
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, []);
  return [data, setData] as const;
}

export function Families({ views }: { views: ReactNode }) {
  const toast = useToast();
  const [data, setData] = useFamilies();
  const [asking, setAsking] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const fams = data?.families ?? [];
  const items = (data?.items ?? []).filter((i) => !q || `${i.name} ${i.meaning}`.toLowerCase().includes(q));
  const open = (data?.requests ?? []).filter((r) => r.status !== 'done');

  const copy = async (it: IllusItem) => {
    try {
      const svg = await fetch(familyFile(it.file)).then((r) => r.text());
      await navigator.clipboard.writeText(svg);
      toast('Copied as SVG — paste into the Board or Figma for editable vectors');
    } catch (e) {
      toast(`Copy failed: ${e}`);
    }
  };
  const move = async (it: IllusItem, family: string) => {
    const next = await api.illusMove(it.id, { family });
    setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === it.id ? next : x)) } : d));
    toast(`Moved to ${fams.find((f) => f.id === family)?.name}`);
  };
  const remove = async (it: IllusItem) => {
    if (!confirm(`Remove “${it.name}” from its family?`)) return;
    await api.illusRemove(it.id);
    setData((d) => (d ? { ...d, items: d.items.filter((x) => x.id !== it.id) } : d));
  };

  return (
    <div className="flex flex-col">
      <Toolbar search={{ value: query, onChange: setQuery, placeholder: 'Search pieces by name or meaning…', count: `${items.length} piece${items.length === 1 ? '' : 's'}` }}>
        <button className="btn btn-primary h-9" onClick={() => setAsking(true)}>
          <Plus size={15} /> New request
        </button>
        {views}
      </Toolbar>

      <div className="flex flex-col gap-10 px-8 pb-16 pt-6 max-lg:px-6">
        {open.length > 0 && (
          <section className="flex flex-col gap-2">
            <span className="label-caps">With the team</span>
            {open.map((r) => (
              <div key={r.id} className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-[13px]">
                <span className={`mt-0.5 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] ${r.status === 'working' ? 'bg-[#2a3346] text-[#a9c1ef]' : 'bg-hover text-muted'}`}>{r.status === 'working' ? 'Working' : 'Queued'}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="leading-relaxed">{r.brief}</span>
                  <span className="text-[12px] text-muted">
                    {[r.for, `${r.count} pieces`, `${r.refs.length} reference${r.refs.length === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}
                  </span>
                </span>
                {r.refs.length > 0 && (
                  <span className="flex -space-x-2">
                    {r.refs.slice(0, 4).map((f) => (
                      <img key={f} src={familyFile(f)} alt="" className="size-9 rounded-md object-cover ring-2 ring-[var(--color-surface,#1b1f1f)]" />
                    ))}
                  </span>
                )}
                {r.status === 'queued' && (
                  <button
                    className="text-[12.5px] text-accent hover:underline"
                    onClick={async () => {
                      await api.illusWithdraw(r.id);
                      setData((d) => (d ? { ...d, requests: d.requests.filter((x) => x.id !== r.id) } : d));
                    }}
                  >
                    Withdraw
                  </button>
                )}
              </div>
            ))}
          </section>
        )}

        {!data ? (
          <p className="text-[13px] text-muted">Loading…</p>
        ) : fams.length === 0 ? (
          <div className="flex max-w-[640px] flex-col gap-3 rounded-2xl border border-dashed border-line p-8">
            <Shapes size={22} className="text-muted" />
            <h2 className="font-display text-[20px] font-medium tracking-[-0.01em]">No families yet</h2>
            <p className="text-[13.5px] leading-relaxed text-muted">
              Send the team a request: a few reference images for the feel, what it's for, and what to make. Maya briefs it, Noor writes the family's style from your references, Jules draws each piece as editable SVG, and Noor passes only what fits the family. Every piece copies into the Board or Figma as vector layers you can recolour and reshape.
            </p>
            <button className="btn btn-primary mt-1 h-9 w-fit" onClick={() => setAsking(true)}>
              <Plus size={15} /> New request
            </button>
          </div>
        ) : (
          fams.map((f) => <FamilySection key={f.id} f={f} items={items.filter((i) => i.family === f.id)} families={fams} onCopy={copy} onMove={move} onRemove={remove} />)
        )}
      </div>

      {asking && (
        <RequestDialog
          onClose={() => setAsking(false)}
          onSent={(r) => {
            setData((d) => (d ? { ...d, requests: [...d.requests, r] } : d));
            setAsking(false);
            toast('Sent to the team');
          }}
        />
      )}
    </div>
  );
}

function FamilySection({ f, items, families, onCopy, onMove, onRemove }: { f: IllusFamily; items: IllusItem[]; families: IllusFamily[]; onCopy: (i: IllusItem) => void; onMove: (i: IllusItem, family: string) => void; onRemove: (i: IllusItem) => void }) {
  const [sheet, setSheet] = useState(false);
  return (
    <section className="flex flex-col gap-4" data-family={f.id}>
      <header className="flex flex-wrap items-end gap-x-4 gap-y-2 border-b border-line pb-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-3">
            <span className="label-caps">{f.for || 'Family'}</span>
            <TeamFaces m={{ team: [f.by.toLowerCase(), ...[...new Set(items.map((i) => i.by.toLowerCase()))].filter((x) => x !== f.by.toLowerCase())], at: f.updatedAt, what: `the ${f.name} family` }} size={16} date="day" />
          </span>
          <h2 className="font-display text-[22px] font-medium tracking-[-0.02em]">{f.name}</h2>
          <p className="max-w-[720px] text-[13px] leading-relaxed text-muted">{f.sheet.intent}</p>
        </div>
        <span className="ml-auto flex items-center gap-3">
          <span className="flex" title="The family's palette">
            {f.sheet.palette.map((c) => (
              <span key={c.hex} className="-ml-1 size-5 rounded-full ring-2 ring-[var(--color-panel,#171c1c)] first:ml-0" style={{ background: c.hex }} title={`${c.role} · ${c.hex}`} />
            ))}
          </span>
          <span className="text-[12px] text-muted">{items.length} pieces</span>
          <button className="btn h-8 text-[12.5px]" onClick={() => setSheet(!sheet)} aria-expanded={sheet}>
            <Avatar id="noor" size={24} /> Noor's style sheet
          </button>
        </span>
      </header>

      {sheet && (
        <div className="grid gap-4 rounded-2xl border border-line bg-surface p-5 text-[13px] leading-relaxed md:grid-cols-2">
          <Field label="Traits">
            <ul className="flex list-disc flex-col gap-1 pl-4">
              {f.sheet.traits.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Field>
          <Field label="Palette">
            <ul className="flex flex-col gap-1.5">
              {f.sheet.palette.map((c) => (
                <li key={c.hex} className="flex items-center gap-2">
                  <span className="size-4 rounded" style={{ background: c.hex }} />
                  <span className="font-mono text-[12px]">{c.hex}</span>
                  <span className="text-muted">{c.role}</span>
                </li>
              ))}
            </ul>
          </Field>
          <Field label="Construction">{f.sheet.construction}</Field>
          <Field label="Light and texture">
            {f.sheet.light} {f.sheet.texture}
          </Field>
          <Field label="Meaning">{f.sheet.meaning}</Field>
          <Field label="Never">
            <ul className="flex list-disc flex-col gap-1 pl-4">
              {f.sheet.never.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Field>
          {f.refs.length > 0 && (
            <Field label="Learned the feel from">
              <span className="flex flex-wrap gap-2">
                {f.refs.map((r) => (
                  <img key={r} src={familyFile(r)} alt="" className="h-16 rounded-md object-cover ring-1 ring-black/20" />
                ))}
              </span>
            </Field>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-[13px] text-muted">No pieces in this family.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {items.map((it) => (
            <li key={it.id} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface" data-illus-item={it.id}>
              <div className="relative grid aspect-[4/3] place-items-center bg-[#f4f1ea] p-4">
                <img src={familyFile(it.file)} alt={it.meaning} className="max-h-full max-w-full" draggable={false} />
                <span className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                  <button className="grid size-8 place-items-center rounded-lg bg-white text-[#1b1f1f] shadow hover:bg-[#eef0ea]" title="Copy as SVG" aria-label={`Copy ${it.name} as SVG`} onClick={() => onCopy(it)}>
                    <Copy size={15} />
                  </button>
                  <a className="grid size-8 place-items-center rounded-lg bg-white text-[#1b1f1f] shadow hover:bg-[#eef0ea]" title="Download SVG" aria-label={`Download ${it.name}`} href={familyFile(it.file)} download={`${it.name}.svg`}>
                    <Download size={15} />
                  </a>
                </span>
              </div>
              <div className="flex flex-col gap-1.5 p-3.5">
                <span className="flex items-center gap-2">
                  <span className="truncate text-[13px] font-medium">{it.name}</span>
                  {it.score != null && <span className="ml-auto font-mono text-[11.5px] text-muted" title="Noor's score">{it.score}/10</span>}
                </span>
                <span className="line-clamp-2 text-[12px] leading-snug text-muted">{it.meaning}</span>
                <TeamFaces m={{ team: [it.by.toLowerCase()], at: it.createdAt, what: it.name }} size={16} date="day" className="mt-0.5" />
                <span className="mt-1 flex items-center gap-2">
                  <label className="sr-only" htmlFor={`mv-${it.id}`}>
                    Move to family
                  </label>
                  <select id={`mv-${it.id}`} className="field h-7 min-w-0 flex-1 py-0 text-[12px]" value={it.family} onChange={(e) => onMove(it, e.target.value)} title={it.movedBy ? 'You moved this piece here' : 'Noor placed it here'}>
                    {families.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                  <button className="icon-btn hover:text-[#f97066]" title="Remove" aria-label={`Remove ${it.name}`} onClick={() => onRemove(it)}>
                    <Trash2 size={14} />
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="label-caps">{label}</span>
      <div>{children}</div>
    </div>
  );
}

function RequestDialog({ onClose, onSent }: { onClose: () => void; onSent: (r: import('./familyTypes').IllusRequest) => void }) {
  const head = useId();
  const toast = useToast();
  const [brief, setBrief] = useState('');
  const [forWhat, setFor] = useState('');
  const [count, setCount] = useState(12);
  const [refs, setRefs] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const add = async (files: File[]) => {
    const imgs = files.filter((f) => /^image\/(png|jpe?g|webp|svg\+xml)$/.test(f.type));
    if (!imgs.length) return;
    setBusy(true);
    try {
      const up = await Promise.all(imgs.map((f) => api.illusRef(f)));
      setRefs((r) => [...r, ...up.map((u) => u.file)]);
    } catch (e) {
      toast(`Upload failed: ${e}`);
    }
    setBusy(false);
  };
  const send = async () => {
    setBusy(true);
    try {
      onSent(await api.illusRequest({ brief, for: forWhat, count, refs }));
    } catch (e) {
      toast(`Could not send: ${e}`);
      setBusy(false);
    }
  };
  return createPortal(
    <Modal labelledBy={head} onClose={onClose} className="w-full max-w-[640px] rounded-[20px]">
      <form
        className="flex flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        onDragOver={(e) => e.dataTransfer.types.includes('Files') && e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void add([...e.dataTransfer.files]);
        }}
        onPaste={(e) => {
          const files = [...e.clipboardData.files];
          if (files.length) void add(files);
        }}
      >
        <header className="flex items-start gap-4 border-b border-line px-6 py-5">
          <div className="flex flex-col gap-1">
            <span className="label-caps">New illustration request</span>
            <h2 id={head} className="font-display text-[20px] font-medium tracking-[-0.02em]">
              What should the team make?
            </h2>
          </div>
          <button type="button" className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="flex flex-col gap-5 px-6 py-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium">Instruction</span>
            <textarea data-autofocus className="field min-h-[96px] py-2 leading-relaxed" value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="e.g. Empty and success states for the watchlist, portfolio and alerts screens. Warm and a little playful, but it has to sit next to live prices without looking childish." />
          </label>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium">For</span>
              <input className="field" list={head + '-for'} value={forWhat} onChange={(e) => setFor(e.target.value)} placeholder="Finance app" />
              <datalist id={head + '-for'}>
                {FOR.map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium">Pieces</span>
              <input className="field" type="number" min={1} max={48} value={count} onChange={(e) => setCount(Number(e.target.value))} />
            </label>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium">References</span>
            <span className="text-[12px] leading-snug text-muted">The feel to learn from — Noor takes the style, never the drawings. Drop, paste or pick images.</span>
            <div className="flex flex-wrap gap-2">
              {refs.map((r) => (
                <span key={r} className="relative">
                  <img src={familyFile(r)} alt="" className="size-20 rounded-lg object-cover ring-1 ring-black/20" />
                  <button type="button" className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[#1b1f1f] text-white ring-1 ring-white/30" aria-label="Remove reference" onClick={() => setRefs(refs.filter((x) => x !== r))}>
                    <X size={11} />
                  </button>
                </span>
              ))}
              <label className="grid size-20 cursor-pointer place-items-center rounded-lg border border-dashed border-line text-muted hover:bg-hover" title="Add references">
                <ImagePlus size={18} />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    void add([...(e.target.files ?? [])]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </div>
        <footer className="flex items-center gap-3 border-t border-line px-6 py-4">
          <span className="text-[12px] text-muted">Maya briefs · Noor sets the style · Jules draws · Noor passes 8+/10</span>
          <button type="submit" className="btn btn-primary ml-auto h-9" disabled={busy || !brief.trim()}>
            Send to the team
          </button>
        </footer>
      </form>
    </Modal>,
    document.body,
  );
}
