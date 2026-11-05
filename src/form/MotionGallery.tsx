import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Copy, Download, FileJson, Image, Layers, MousePointerClick, Play, RotateCcw, Shapes, Sparkles, SquareDashedMousePointer, X, Zap } from 'lucide-react';
import { Toolbar, countLabel } from '../components/Toolbar';
import { MultiSelect, SelectedChips, type MultiOption } from '../components/MultiSelect';
import { FolderRow } from '../components/FolderRow';
import { useHash } from '../lib/route';
import { useToast } from '../lib/toast';
import { copyText } from '../lib/copy';
import { COLLECTIONS, MOTION, collectionName, motionDoc, type Collection, type MotionItem } from './data';
import { downloadText, selfContained } from './export';

const ICON: Record<Collection, ReactNode> = {
  objects: <Shapes size={16} />,
  applied: <MousePointerClick size={16} />,
  studies: <Layers size={16} />,
  lab: <Zap size={16} />,
  fundamentals: <SquareDashedMousePointer size={16} />,
};

/**
 * Illustrations → Motion interactions. The same shape as the illustration library: collections
 * down the side, a grid of stills, and a viewer that runs the real piece.
 * #/illustrations/motion/<collection>
 */
export function MotionGallery({ views }: { views: ReactNode }) {
  const hash = useHash();
  const seg = hash.split('/')[3]?.split('?')[0];
  const collection = COLLECTIONS.some((c) => c.id === seg) ? (seg as Collection) : null;
  const [query, setQuery] = useState('');
  const [kinds, setKinds] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const inCollection = useMemo(() => MOTION.filter((m) => !collection || m.collection === collection), [collection]);
  const kindOptions = useMemo<MultiOption[]>(() => {
    const counts = new Map<string, number>();
    for (const m of inCollection) counts.set(m.kind, (counts.get(m.kind) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ value: k, label: k, count: n }));
  }, [inCollection]);
  // kinds picked in one collection may not exist in the next; drop them quietly
  useEffect(() => {
    setKinds((ks) => ks.filter((k) => kindOptions.some((o) => o.value === k)));
  }, [kindOptions]);

  const q = query.trim().toLowerCase();
  const items = inCollection.filter(
    (m) =>
      (!kinds.length || kinds.includes(m.kind)) &&
      (!q || [m.name, m.kind, m.title, m.material, m.why, m.use, m.action, m.hint, collectionName(m.collection)].filter(Boolean).join(' ').toLowerCase().includes(q)),
  );
  const counts = useMemo(() => new Map(COLLECTIONS.map((c) => [c.id, MOTION.filter((m) => m.collection === c.id).length])), []);
  const current = COLLECTIONS.find((c) => c.id === collection);
  const go = (id: Collection | '') => (window.location.hash = `/illustrations/motion${id ? `/${id}` : ''}`);
  const openIdx = items.findIndex((m) => m.id === open);

  return (
    <div className="flex flex-col">
      <Toolbar
        search={{ value: query, onChange: setQuery, placeholder: 'Search interactions, kinds, outcomes…', count: countLabel(items.length, 'interaction') }}
        below={
          kinds.length ? (
            <>
              <SelectedChips options={kindOptions} selected={kinds} onChange={setKinds} />
              <button className="ml-1 text-[12.5px] font-medium text-muted hover:text-ink" onClick={() => setKinds([])}>
                Clear all
              </button>
            </>
          ) : null
        }
      >
        <MultiSelect label="Kind" options={kindOptions} selected={kinds} onChange={setKinds} placeholder="Search kinds…" align="right" />
        {/* last, so the view switch sits in the same place in both views */}
        {views}
      </Toolbar>

      <div className="flex min-h-[calc(100vh-61px)]">
        <aside className="sticky top-[61px] flex h-[calc(100vh-61px)] w-[240px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-panel p-3">
          <FolderRow icon={<Sparkles size={16} />} name="All motion" count={MOTION.length} active={!collection} onClick={() => go('')} />
          <div className="label-caps mt-4 px-2 pb-1">Collections</div>
          {COLLECTIONS.map((c) => (
            <FolderRow key={c.id} icon={ICON[c.id]} name={c.name} count={counts.get(c.id) ?? 0} active={collection === c.id} onClick={() => go(c.id)} />
          ))}
          <p className="mt-auto px-2 pt-6 text-[12px] leading-relaxed text-muted">Working pieces, not videos. Open one to run it, then take the HTML, the Lottie file or a still for Figma.</p>
        </aside>

        <section className="min-w-0 flex-1 p-6">
          <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{current?.name ?? 'All motion'}</h2>
            <span className="text-[13px] tabular-nums text-muted">{items.length}</span>
            <p className="basis-full text-[13px] text-muted lg:ml-auto lg:basis-auto lg:text-right">{current?.blurb ?? 'Five collections, one library. Every piece runs in the browser and ends in a stable state.'}</p>
          </div>

          {items.length === 0 ? (
            <p className="text-[13px] text-muted">Nothing matches “{query}”.</p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-5 gap-y-7">
              {items.map((m, i) => (
                <MotionTile key={m.id} item={m} index={i} onOpen={() => setOpen(m.id)} />
              ))}
            </div>
          )}
        </section>
      </div>

      {openIdx >= 0 && (
        <MotionViewer
          item={items[openIdx]}
          position={[openIdx + 1, items.length]}
          onClose={() => setOpen(null)}
          onPrev={openIdx > 0 ? () => setOpen(items[openIdx - 1].id) : undefined}
          onNext={openIdx < items.length - 1 ? () => setOpen(items[openIdx + 1].id) : undefined}
        />
      )}
    </div>
  );
}

function MotionTile({ item: m, index, onOpen }: { item: MotionItem; index: number; onOpen: () => void }) {
  return (
    <article className="group/tile min-w-0">
      <button className="relative block w-full overflow-hidden rounded-xl ring-1 ring-black/10 transition-shadow group-hover/tile:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)]" style={{ background: m.bg ?? m.palette?.[0] ?? '#eff0e7', aspectRatio: '4 / 3' }} onClick={onOpen} aria-label={`Open ${m.name}`}>
        <img src={m.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
        <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition-opacity group-hover/tile:opacity-100">
          <Play size={13} />
        </span>
      </button>
      <div className="flex items-start gap-3 pt-3">
        <span className="pt-0.5 font-mono text-[11px] text-muted">{String(index + 1).padStart(2, '0')}</span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14px] font-medium">{m.name}</h3>
          <p className="mt-0.5 truncate text-[12px] text-muted">
            {m.kind} · {collectionName(m.collection)}
          </p>
        </div>
      </div>
    </article>
  );
}

function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="label-caps">{label}</span>
      <div className="text-[13px] leading-relaxed text-ink/90">{children}</div>
    </div>
  );
}

/** Runs the real piece in a frame, with its reasoning and exports beside it. ←/→ move, Esc closes. */
function MotionViewer({ item: m, position, onClose, onPrev, onNext }: { item: MotionItem; position: [number, number]; onClose: () => void; onPrev?: () => void; onNext?: () => void }) {
  const toast = useToast();
  const [run, setRun] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev?.();
      if (e.key === 'ArrowRight') onNext?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  const withDoc = async (what: string, fn: (html: string) => void | Promise<void>) => {
    setBusy(true);
    try {
      await fn(await selfContained(motionDoc(m.id)));
    } catch (e) {
      toast(`${what} failed: ${e instanceof Error ? e.message : e}`);
    } finally {
      setBusy(false);
    }
  };
  const copyHtml = () => withDoc('Copy', async (html) => { await copyText(html); toast(`“${m.name}” copied as a working HTML file`); });
  const downloadHtml = () => withDoc('Download', (html) => downloadText(html, `Form-${m.id}.html`));
  const downloadLottie = async () => {
    if (!m.lottie) return;
    downloadText(await (await fetch(m.lottie)).text(), `Form-${m.id}.json`, 'application/json');
  };
  const copyStill = async () => {
    await copyText(await (await fetch(m.poster)).text());
    toast(`“${m.name}” still copied as SVG · paste in Figma`);
  };
  const bg = m.bg ?? m.palette?.[0] ?? '#eff0e7';

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-6 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="grid h-full max-h-[860px] w-full max-w-[1280px] grid-cols-[1fr_340px] overflow-hidden rounded-2xl border border-line bg-canvas shadow-2xl">
        <div className="relative min-h-0" style={{ background: bg }}>
          <iframe key={`${m.id}-${run}`} src={motionDoc(m.id)} title={m.name} className="h-full w-full border-0" sandbox="allow-scripts allow-same-origin allow-downloads allow-modals" allow="clipboard-write" />
        </div>
        <aside className="flex min-h-0 flex-col border-l border-line">
          <div className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-3">
            <button className="icon-btn" onClick={onPrev} disabled={!onPrev} aria-label="Previous">
              <ChevronLeft size={17} />
            </button>
            <span className="min-w-[52px] text-center font-mono text-[11.5px] tabular-nums text-muted">
              {position[0]} / {position[1]}
            </span>
            <button className="icon-btn" onClick={onNext} disabled={!onNext} aria-label="Next">
              <ChevronRight size={17} />
            </button>
            <button className="icon-btn ml-auto" onClick={() => setRun((n) => n + 1)} title="Reset the demo" aria-label="Reset the demo">
              <RotateCcw size={15} />
            </button>
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
            <div>
              <span className="label-caps">
                {collectionName(m.collection)} · {m.kind}
              </span>
              <h2 className="mt-1.5 text-[20px] font-semibold leading-tight tracking-[-0.02em]">{m.name}</h2>
              {m.title && <p className="mt-1 text-[13.5px] text-muted">{m.title}</p>}
            </div>
            {m.material && <Block label="Material">{m.material}</Block>}
            {m.why && <Block label="Why it moves">{m.why}</Block>}
            {m.use && m.use !== m.why && <Block label="Use it for">{m.use}</Block>}
            {m.hint && <Block label="Try">{m.hint}</Block>}
            {m.avoid && <Block label="Avoid">{m.avoid}</Block>}
            {m.before && (
              <Block label="The flow">
                <ol className="flex flex-col gap-1.5">
                  {[
                    ['Before', m.before],
                    ['Action', m.action],
                    ['After', m.after],
                  ].map(([l, v]) => (
                    <li key={l} className="flex gap-3">
                      <span className="w-12 shrink-0 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">{l}</span>
                      <span>{v}</span>
                    </li>
                  ))}
                </ol>
              </Block>
            )}
            {(m.trigger || m.duration) && (
              <div className="grid grid-cols-2 gap-4">
                {m.trigger && <Block label="Trigger">{m.trigger}</Block>}
                {m.duration && <Block label="Duration">{m.duration}</Block>}
              </div>
            )}
            {m.states && (
              <Block label="States">
                <div className="flex flex-wrap gap-1.5">
                  {m.states.map((s) => (
                    <span key={s} className="rounded-md border border-line px-2 py-1 text-[12px]">
                      {s}
                    </span>
                  ))}
                </div>
              </Block>
            )}
            {m.properties && (
              <Block label="Properties">
                <table className="w-full text-[12.5px]">
                  <tbody>
                    {m.properties.map(([name, change, time]) => (
                      <tr key={name} className="border-t border-line">
                        <td className="py-1.5 pr-2 font-medium">{name}</td>
                        <td className="py-1.5 pr-2 text-muted">{change}</td>
                        <td className="py-1.5 text-right font-mono text-muted">{time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Block>
            )}
            {m.palette && (
              <Block label="Palette">
                <div className="flex gap-2">
                  {m.palette.map((hex) => (
                    <button key={hex} className="group/sw flex flex-col items-start gap-1" onClick={() => copyText(hex).then(() => toast(`Copied ${hex}`))} title={`Copy ${hex}`}>
                      <span className="size-9 rounded-lg ring-1 ring-black/10" style={{ background: hex }} />
                      <span className="font-mono text-[10.5px] text-muted group-hover/sw:text-ink">{hex}</span>
                    </button>
                  ))}
                </div>
              </Block>
            )}
            {m.figma && <Block label="In Figma">{m.figma}</Block>}
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 border-t border-line p-4">
            <button className="btn btn-primary h-9" onClick={copyHtml} disabled={busy}>
              <Copy size={14} /> Copy HTML
            </button>
            <button className="btn h-9" onClick={downloadHtml} disabled={busy} title="A self-contained, working file">
              <Download size={14} /> HTML
            </button>
            {m.lottie && (
              <button className="btn h-9" onClick={downloadLottie} title="The animation as Lottie JSON">
                <FileJson size={14} /> Lottie
              </button>
            )}
            {m.exports.includes('svg') && (
              <button className="btn h-9" onClick={copyStill} title="A still frame as SVG, for Figma">
                <Image size={14} /> SVG still
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
