import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Download, ExternalLink, MoreHorizontal, Pencil, Search, Trash2, Upload, X } from 'lucide-react';
import type { LogoEntry, LogoLibrary } from '../types';
import { api, type LogoCandidate } from '../lib/api';
import { copyText } from '../lib/copy';
import { useToast } from '../lib/toast';
import { Toolbar, countLabel } from '../components/Toolbar';
import { Modal, Spinner } from '../studio/ui';
import { IconViews } from './Icons';

type Row = { key: string; id: string; name: string; sub: string; url: string; svgUrl: string; yours?: LogoEntry; hex?: string };
const fileUrl = (f: string) => `/api/logos/file/${f}`;

/** #/icons/logos — your brand marks first, then the Simple Icons set; find more on Wikimedia Commons or upload. */
export function Logos() {
  const toast = useToast();
  const [lib, setLib] = useState<LogoLibrary | null>(null);
  const [error, setError] = useState('');
  const [set, setSet] = useState<'yours' | 'simple'>('yours');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [finding, setFinding] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [naming, setNaming] = useState<{ id: string; name: string; aliases: string } | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const reload = () => api.logos().then(setLib).catch((e) => setError(String(e)));
  useEffect(() => {
    reload();
  }, []);
  // searching with nothing in your set yet should still find something
  useEffect(() => {
    if (lib && !lib.yours.length) setSet('simple');
  }, [lib]);

  const rows = useMemo<Row[]>(() => {
    if (!lib) return [];
    const yours = lib.yours.map((l) => ({ key: `y-${l.id}`, id: l.id, name: l.name, sub: l.source === 'commons' ? `Commons · ${l.credit?.license || 'see credit'}` : l.source === 'upload' ? 'Uploaded' : 'Simple Icons', url: l.file ? fileUrl(l.file) : `/api/logos/by/${l.id}`, svgUrl: l.file ? fileUrl(l.file) : `/api/logos/by/${l.id}`, yours: l }));
    const simple = lib.simple.map((s) => ({ key: `s-${s.slug}`, id: s.slug, name: s.title, sub: `Simple Icons · #${s.hex}`, url: `/api/logos/file/si-${s.slug}.svg?color=${s.hex}`, svgUrl: `/api/logos/file/si-${s.slug}.svg?color=${s.hex}`, hex: s.hex }));
    return set === 'yours' ? yours : simple;
  }, [lib, set]);
  const q = query.trim().toLowerCase();
  const visible = rows.filter((r) => !q || [r.name, r.id, ...(r.yours?.aliases ?? [])].join(' ').toLowerCase().includes(q));
  const PER = 120;
  const pages = Math.max(1, Math.ceil(visible.length / PER));
  const at = Math.min(page, pages - 1);
  const shown = visible.slice(at * PER, at * PER + PER);
  // a new search or set starts on the first page
  useEffect(() => setPage(0), [q, set]);
  const goPage = (n: number) => {
    setPage(n);
    document.querySelector('main')?.scrollTo({ top: 0 });
  };

  const copySvg = async (r: Row) => {
    const svg = await (await fetch(r.svgUrl)).text();
    if (!/<svg[\s>]/i.test(svg)) {
      toast('This mark is a bitmap: download it instead of copying as SVG');
      return;
    }
    await copyText(svg);
    toast(`“${r.name}” copied as SVG · paste in Figma`);
  };
  const download = (r: Row) => {
    const a = document.createElement('a');
    a.href = r.url;
    a.download = `${r.id}.${r.yours?.file?.split('.').pop() ?? 'svg'}`;
    a.click();
  };
  const upload = async (files: File[]) => {
    for (const f of files) {
      try {
        await api.uploadLogo(f);
      } catch (e) {
        toast(`Upload failed: ${e}`);
      }
    }
    await reload();
    setSet('yours');
  };
  const saveName = async () => {
    if (!naming) return;
    const { id, name, aliases } = naming;
    setNaming(null);
    await api.updateLogo(id, { name, aliases: aliases.split(',').map((a) => a.trim()).filter(Boolean) });
    reload();
  };

  if (error) return <div className="p-8 text-[13px] text-[#f97066]">Could not load the logo set ({error}). Is the API running?</div>;
  if (!lib) return <div className="p-8 text-[13px] text-muted">Loading logos…</div>;

  return (
    <div className="flex flex-col">
      <Toolbar search={{ value: query, onChange: setQuery, placeholder: 'Search brands…', count: countLabel(visible.length, 'logo') }}>
        <div className="seg-group" role="tablist" aria-label="Logo set">
          {(
            [
              ['yours', 'Your set', lib.yours.length],
              ['simple', 'Simple Icons', lib.simple.length],
            ] as const
          ).map(([id, label, n]) => (
            <button key={id} role="tab" aria-selected={set === id} data-active={set === id} className="seg" onClick={() => setSet(id)} title={id === 'simple' ? 'CC0 monochrome marks in their brand colour' : 'Marks you imported from Wikimedia Commons or uploaded'}>
              {label}
              <span className="seg-count">{n.toLocaleString()}</span>
            </button>
          ))}
        </div>
        <button className="btn h-9" onClick={() => picker.current?.click()}>
          <Upload size={15} /> Upload
        </button>
        <input ref={picker} type="file" multiple accept="image/svg+xml,image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => (upload([...(e.target.files ?? [])]), (e.target.value = ''))} />
        <button className="btn btn-primary h-9" onClick={() => setFinding(true)}>
          <Search size={15} /> Find a logo
        </button>
        {/* last, so the view switch sits in the same place in both views */}
        <IconViews logos />
      </Toolbar>

      <div className="flex flex-col gap-5 p-6">
        {visible.length === 0 ? (
          <p className="text-[13px] text-muted">
            {set === 'yours' && !lib.yours.length ? 'Your set is empty. Find a logo on Wikimedia Commons or upload an SVG, and designers will place the real mark instead of typing the name.' : `Nothing matches “${query}”.${set === 'yours' ? ' Try the Simple Icons set, or Find a logo.' : ''}`}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] gap-4">
            {shown.map((r) => (
              <article key={r.key} className="group/logo relative min-w-0">
                <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-[#E5E8DC] bg-[#FCFCF7] p-6">
                  <img src={r.url} alt={r.name} loading="lazy" className="max-h-full max-w-full object-contain" style={{ maxHeight: 56 }} />
                </div>
                <div className="flex items-start gap-2 pt-2.5">
                  {naming?.id === r.id ? (
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <input className="field h-8" autoFocus value={naming.name} onChange={(e) => setNaming({ ...naming, name: e.target.value })} onKeyDown={(e) => (e.key === 'Enter' ? saveName() : e.key === 'Escape' ? setNaming(null) : null)} aria-label="Logo name" />
                      <input className="field h-8 text-[12px]" value={naming.aliases} placeholder="aliases, comma separated" onChange={(e) => setNaming({ ...naming, aliases: e.target.value })} onKeyDown={(e) => (e.key === 'Enter' ? saveName() : e.key === 'Escape' ? setNaming(null) : null)} aria-label="Aliases" />
                      <span className="flex gap-1">
                        <button className="btn h-7 !px-2 text-[12px]" onClick={saveName}>
                          <Check size={12} /> Save
                        </button>
                        <button className="btn h-7 !px-2 text-[12px]" onClick={() => setNaming(null)}>
                          Cancel
                        </button>
                      </span>
                    </div>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[13.5px] font-medium">{r.name}</h3>
                      <p className="mt-0.5 truncate text-[11.5px] text-muted" title={r.yours?.aliases.length ? `also: ${r.yours.aliases.join(', ')}` : undefined}>
                        {r.sub}
                      </p>
                    </div>
                  )}
                  <div className="flex shrink-0 items-center opacity-0 transition-opacity focus-within:opacity-100 group-hover/logo:opacity-100">
                    <button className="icon-btn" onClick={() => copySvg(r)} title="Copy SVG" aria-label={`Copy ${r.name} as SVG`}>
                      <Copy size={14} />
                    </button>
                    <button className="icon-btn" onClick={() => download(r)} title="Download" aria-label={`Download ${r.name}`}>
                      <Download size={14} />
                    </button>
                    {r.yours && (
                      <button className="icon-btn" onClick={() => setMenu(menu === r.id ? null : r.id)} aria-label="More">
                        <MoreHorizontal size={14} />
                      </button>
                    )}
                  </div>
                </div>
                {menu === r.id && r.yours && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setMenu(null)} />
                    <div className="absolute right-0 top-[calc(75%+40px)] z-40 w-[180px] rounded-lg border border-line bg-hover py-1 shadow-xl">
                      <button className="flex h-8 w-full items-center gap-2 px-3 text-[12.5px] hover:bg-surface" onClick={() => (setMenu(null), setNaming({ id: r.id, name: r.name, aliases: r.yours!.aliases.join(', ') }))}>
                        <Pencil size={13} /> Rename / aliases
                      </button>
                      {r.yours.credit?.url && (
                        <a className="flex h-8 w-full items-center gap-2 px-3 text-[12.5px] hover:bg-surface" href={r.yours.credit.url} target="_blank" rel="noopener noreferrer" onClick={() => setMenu(null)}>
                          <ExternalLink size={13} /> Source on Commons
                        </a>
                      )}
                      <button
                        className="flex h-8 w-full items-center gap-2 px-3 text-[12.5px] text-red-300 hover:bg-surface"
                        onClick={async () => {
                          setMenu(null);
                          if (!confirm(`Remove “${r.name}” from the logo set?`)) return;
                          await api.deleteLogo(r.id);
                          reload();
                        }}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
        {pages > 1 && (
          /* pinned to the bottom like the toolbar is to the top: same glass bar, same rounded container */
          <div className="sticky bottom-0 z-20 -mx-6 -mb-5 border-t border-line bg-canvas/90 px-6 py-3 backdrop-blur">
            <nav className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border border-line bg-panel py-2 pl-4 pr-2" aria-label="Pages">
              <span className="text-[12.5px] tabular-nums text-muted">
                <span className="font-medium text-ink">
                  {(at * PER + 1).toLocaleString()}–{Math.min(visible.length, at * PER + PER).toLocaleString()}
                </span>{' '}
                of {visible.length.toLocaleString()} logos
              </span>
              <span className="ml-auto text-[12px] tabular-nums text-muted max-sm:hidden">
                Page {at + 1} of {pages}
              </span>
              <div className="seg-group max-sm:ml-auto">
                <button className="seg !px-2 disabled:cursor-not-allowed disabled:opacity-35" disabled={at === 0} onClick={() => goPage(at - 1)} aria-label="Previous page">
                  <ChevronLeft size={15} />
                </button>
                {Array.from({ length: pages }, (_, i) => i)
                  .filter((i) => i === 0 || i === pages - 1 || Math.abs(i - at) <= 1)
                  .flatMap((i, k, arr) => [
                    ...(k > 0 && i - arr[k - 1] > 1 ? [<span key={`gap-${i}`} className="grid w-6 place-items-center text-[12px] text-muted max-sm:hidden" aria-hidden>…</span>] : []),
                    <button key={i} className={`seg min-w-[32px] justify-center tabular-nums ${i === at ? '' : 'max-sm:hidden'}`} data-active={i === at} aria-current={i === at ? 'page' : undefined} onClick={() => goPage(i)}>
                      {i + 1}
                    </button>,
                  ])}
                <button className="seg !px-2 disabled:cursor-not-allowed disabled:opacity-35" disabled={at === pages - 1} onClick={() => goPage(at + 1)} aria-label="Next page">
                  <ChevronRight size={15} />
                </button>
              </div>
            </nav>
          </div>
        )}
        {set === 'yours' && lib.yours.some((l) => l.source === 'commons') && <p className="text-[12px] leading-relaxed text-muted">Marks from Wikimedia Commons keep their licence and source in the entry. They are trademarks of their owners; use them to show real products in design work, not as your own branding.</p>}
      </div>

      {finding && (
        <FindLogo
          initial={query}
          onClose={() => setFinding(false)}
          onAdded={async () => {
            await reload();
            setSet('yours');
          }}
        />
      )}
    </div>
  );
}

/** Search Wikimedia Commons for a brand and import the mark you pick. */
function FindLogo({ initial, onClose, onAdded }: { initial: string; onClose: () => void; onAdded: () => Promise<void> }) {
  const toast = useToast();
  const [q, setQ] = useState(initial);
  const [results, setResults] = useState<LogoCandidate[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [err, setErr] = useState('');
  const search = async (term = q) => {
    if (!term.trim()) return;
    setErr('');
    setResults(null);
    try {
      setResults(await api.searchLogos(term.trim()));
    } catch (e) {
      setErr(String(e));
      setResults([]);
    }
  };
  useEffect(() => {
    if (initial.trim()) search(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const add = async (c: LogoCandidate) => {
    setBusy(c.title);
    try {
      await api.importLogo(c.title, q.trim() || undefined, []);
      setAdded((s) => new Set(s).add(c.title));
      toast(`“${c.name}” added to your set`);
      await onAdded();
    } catch (e) {
      toast(`Could not add: ${e}`);
    } finally {
      setBusy(null);
    }
  };
  return (
    <Modal labelledBy="find-logo" onClose={onClose} className="w-full max-w-[920px]">
      <div className="flex items-center gap-3 border-b border-line px-6 py-4">
        <h2 id="find-logo" className="text-[16px] font-semibold">
          Find a logo
        </h2>
        <span className="text-[12.5px] text-muted">Wikimedia Commons · SVG where it exists</span>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </div>
      <form
        className="flex gap-2 px-6 pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <input className="field" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Brand name, e.g. Moneycontrol, NSE, Flipkart" aria-label="Brand name" />
        <button className="btn btn-primary h-9 shrink-0" type="submit" disabled={!q.trim()}>
          <Search size={14} /> Search
        </button>
      </form>
      <div className="max-h-[60vh] overflow-y-auto p-6">
        {results === null && q.trim() ? (
          <div className="flex items-center gap-2 text-[13px] text-muted">
            <Spinner /> Searching Commons…
          </div>
        ) : err ? (
          <p className="text-[13px] text-[#f97066]">{err}</p>
        ) : results && results.length === 0 ? (
          <p className="text-[13px] text-muted">Nothing on Commons for “{q}”. Try the company's full name, or upload the SVG from their press kit.</p>
        ) : results ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {results.map((c) => (
              <li key={c.title} className="flex flex-col gap-2">
                <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-[#E5E8DC] bg-[#FCFCF7] p-5">
                  <img src={c.thumb} alt="" className="max-h-full max-w-full object-contain" style={{ maxHeight: 64 }} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium" title={c.name}>
                    {c.name}
                  </div>
                  <div className="truncate text-[11.5px] text-muted">
                    {c.mime === 'image/svg+xml' ? 'SVG' : `${c.mime.split('/')[1].toUpperCase()} ${c.width}×${c.height}`} · {c.license || 'licence on page'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn h-8 flex-1" disabled={busy === c.title || added.has(c.title)} onClick={() => add(c)}>
                    {added.has(c.title) ? (
                      <>
                        <Check size={13} /> Added
                      </>
                    ) : busy === c.title ? (
                      'Adding…'
                    ) : (
                      'Add to set'
                    )}
                  </button>
                  <a className="icon-btn" href={c.page} target="_blank" rel="noopener noreferrer" title="Open on Commons" aria-label="Open on Commons">
                    <ExternalLink size={14} />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-muted">Type a brand and search. Pick the official mark, preferably the SVG.</p>
        )}
      </div>
    </Modal>
  );
}
