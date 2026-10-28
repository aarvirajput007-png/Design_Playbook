import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Folder, FolderInput, FolderPlus, Images, Inbox, MoreHorizontal, Pencil, Play, Trash2, Upload, X } from 'lucide-react';
import type { Asset, AssetFolder, AssetLibrary } from '../types';
import { api } from '../lib/api';
import { copyAsset, copyText } from '../lib/copy';
import { COLLECTION, DEFAULT_ACCENT, ILLUSTRATION_ACCENTS, bake } from '../illustrations';
import { useToast } from '../lib/toast';
import { Toolbar, countLabel } from '../components/Toolbar';

/** Which list is open: everything, items not in a folder, or one folder. */
type View = 'all' | 'unsorted' | string;

const ACCEPT = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,video/mp4,video/webm,video/quicktime';
const isVideo = (a: Asset) => a.type.startsWith('video/');
const kb = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

export function Illustrations() {
  const toast = useToast();
  const [lib, setLib] = useState<AssetLibrary | null>(null);
  const [error, setError] = useState('');
  const [view, setView] = useState<View>('all');
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState<Asset | null>(null);
  const [naming, setNaming] = useState<{ id?: string; name: string } | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  const reload = useCallback(() => api.assets().then(setLib).catch((e) => setError(String(e))), []);
  useEffect(() => {
    reload();
  }, [reload]);

  const folderId = view === 'all' || view === 'unsorted' ? null : view;

  const upload = useCallback(
    async (files: File[]) => {
      const ok = files.filter((f) => ACCEPT.split(',').includes(f.type));
      if (ok.length < files.length) toast(`${files.length - ok.length} file(s) skipped: use PNG, JPG, GIF, WebP, SVG, AVIF, MP4, WebM or MOV`);
      if (!ok.length) return;
      setUploading((n) => n + ok.length);
      let done = 0;
      for (const f of ok) {
        try {
          await api.upload(f, folderId);
          done++;
        } catch (e) {
          toast(`Couldn’t upload ${f.name}: ${e}`);
        } finally {
          setUploading((n) => n - 1);
        }
      }
      await reload();
      if (done) toast(`${done} ${done === 1 ? 'file' : 'files'} added${folderId ? ` to ${lib?.folders.find((x) => x.id === folderId)?.name}` : ''}`);
    },
    [folderId, lib, reload, toast],
  );

  // paste an image from the clipboard (⌘V) to save it into the open folder
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return;
      const files = [...(e.clipboardData?.files ?? [])];
      if (files.length) {
        e.preventDefault();
        upload(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [upload]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of lib?.items ?? []) m.set(it.folderId ?? 'unsorted', (m.get(it.folderId ?? 'unsorted') ?? 0) + 1);
    return m;
  }, [lib]);

  if (error) return <div className="p-8 text-[13px] text-[#f97066]">Could not load illustrations ({error}). Is the API running? Try `npm run dev`.</div>;
  if (!lib) return <div className="p-8 text-[13px] text-muted">Loading illustrations…</div>;

  const q = query.trim().toLowerCase();
  const items = lib.items.filter(
    (a) => (view === 'all' || (view === 'unsorted' ? a.folderId === null : a.folderId === view)) && (!q || a.name.toLowerCase().includes(q) || lib.folders.find((f) => f.id === a.folderId)?.name.toLowerCase().includes(q)),
  );
  const current = lib.folders.find((f) => f.id === view);
  const title = view === 'all' ? 'All illustrations' : view === 'unsorted' ? 'Unsorted' : (current?.name ?? 'Folder');
  // nothing saved, nothing being named, nothing uploading: show only the drop zone
  const bare = lib.items.length === 0 && lib.folders.length === 0 && !naming && uploading === 0;

  const saveFolder = async () => {
    if (!naming) return;
    const name = naming.name.trim();
    if (!name) return setNaming(null);
    try {
      if (naming.id) await api.renameFolder(naming.id, name);
      else {
        const f = await api.createFolder(name);
        setView(f.id);
      }
      setNaming(null);
      await reload();
    } catch (e) {
      toast(String(e).replace(/^Error: \d+ /, '').replace(/^\{"error":"|"\}$/g, ''));
    }
  };

  const deleteFolder = async (f: AssetFolder) => {
    const n = counts.get(f.id) ?? 0;
    if (!confirm(`Delete folder “${f.name}”?${n ? ` Its ${n} file(s) move to Unsorted.` : ''}`)) return;
    await api.deleteFolder(f.id);
    if (view === f.id) setView('all');
    await reload();
    toast(`Folder “${f.name}” deleted`);
  };

  const move = async (a: Asset, to: string | null) => {
    await api.updateAsset(a.id, { folderId: to });
    await reload();
    toast(`Moved to ${to ? lib.folders.find((f) => f.id === to)?.name : 'Unsorted'}`);
  };

  const remove = async (a: Asset) => {
    if (!confirm(`Delete “${a.name}”? This removes the file.`)) return;
    await api.deleteAsset(a.id);
    setOpen(null);
    await reload();
    toast('Deleted');
  };

  const copy = async (a: Asset) => {
    try {
      const how = await copyAsset(api.assetUrl(a), a.type);
      toast(how === 'svg' ? 'SVG copied: paste into Figma for editable vectors' : how === 'image' ? 'Image copied: paste anywhere with ⌘V' : 'Link copied (videos can’t go on the clipboard)');
    } catch (e) {
      toast(`Copy failed: ${e}`);
    }
  };

  return (
    <div
      className="relative flex flex-col"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(e) => e.currentTarget === e.target && setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        upload([...e.dataTransfer.files]);
      }}
    >
      <Toolbar search={{ value: query, onChange: setQuery, placeholder: 'Search by name or folder…', count: countLabel(items.length, 'item') }}>
        <button className="btn h-9" onClick={() => setNaming({ name: '' })}>
          <FolderPlus size={15} /> New folder
        </button>
        <button className="btn btn-primary h-9" onClick={() => picker.current?.click()}>
          <Upload size={15} /> Upload
        </button>
        <input
          ref={picker}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            upload([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
      </Toolbar>

      <div className="flex min-h-[calc(100vh-72px-61px)]">
        {/* folders — hidden while the library is empty, so the drop zone stands alone */}
        {!bare && <aside className="sticky top-[61px] flex h-[calc(100vh-72px-61px)] w-[240px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-panel p-3">
          <FolderRow icon={<Images size={16} />} name="All illustrations" count={lib.items.length} active={view === 'all'} onClick={() => setView('all')} />
          <FolderRow icon={<Inbox size={16} />} name="Unsorted" count={counts.get('unsorted') ?? 0} active={view === 'unsorted'} onClick={() => setView('unsorted')} />
          <div className="label-caps mt-4 flex items-center justify-between px-2 pb-1">
            Folders
            <button className="grid size-6 place-items-center rounded-md text-muted hover:bg-hover hover:text-ink" onClick={() => setNaming({ name: '' })} title="New folder" aria-label="New folder">
              <FolderPlus size={14} />
            </button>
          </div>
          {lib.folders.map((f) =>
            naming?.id === f.id ? (
              <FolderNameInput key={f.id} value={naming.name} onChange={(name) => setNaming({ ...naming, name })} onSave={saveFolder} onCancel={() => setNaming(null)} />
            ) : (
              <FolderRow
                key={f.id}
                icon={<Folder size={16} />}
                name={f.name}
                count={counts.get(f.id) ?? 0}
                active={view === f.id}
                onClick={() => setView(f.id)}
                onRename={() => setNaming({ id: f.id, name: f.name })}
                onDelete={() => deleteFolder(f)}
              />
            ),
          )}
          {naming && !naming.id && <FolderNameInput value={naming.name} onChange={(name) => setNaming({ name })} onSave={saveFolder} onCancel={() => setNaming(null)} placeholder="Folder name, e.g. Tech" />}
          {!lib.folders.length && !naming && <p className="px-2 py-2 text-[12.5px] leading-relaxed text-muted">Make folders like “Tech”, “Creative” or “Onboarding” to keep references organised.</p>}
        </aside>}

        {/* grid */}
        <section className="min-w-0 flex-1 p-6">
          {!bare && <div className="mb-5 flex items-baseline gap-3">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{title}</h2>
            <span className="text-[13px] tabular-nums text-muted">{items.length}</span>
            {uploading > 0 && <span className="ml-auto text-[12.5px] text-muted">Uploading {uploading}…</span>}
          </div>}

          {items.length === 0 ? (
            <button
              onClick={() => picker.current?.click()}
              className="grid w-full place-items-center rounded-2xl border-2 border-dashed border-line bg-surface/60 px-6 py-20 text-center transition-colors hover:border-[#4a5a4c] hover:bg-hover"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-thumb text-muted">
                <Upload size={22} />
              </span>
              <span className="mt-4 text-[15px] font-semibold">{q ? `Nothing matches “${query}”` : `Add illustrations${current ? ` to ${current.name}` : ''}`}</span>
              <span className="mt-1 max-w-[380px] text-[13px] leading-relaxed text-muted">
                Drag files here, paste with ⌘V, or click to browse. PNG, JPG, GIF, WebP, SVG and short reels (MP4, WebM, MOV).
              </span>
              {bare && <span className="mt-3 text-[12.5px] text-muted">Once you add a few, folders like “Tech” or “Creative” appear on the left.</span>}
            </button>
          ) : (
            // masonry: keeps each piece at its own aspect ratio, like a moodboard
            <div className="gap-5 [column-width:260px]">
              {items.map((a) => (
                <AssetTile key={a.id} asset={a} folders={lib.folders} onOpen={() => setOpen(a)} onCopy={() => copy(a)} onMove={(to) => move(a, to)} onDelete={() => remove(a)} />
              ))}
            </div>
          )}

          {(view === 'all' || bare) && !q && <FormCollection />}
        </section>
      </div>

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-accent/10 backdrop-blur-[2px]">
          <div className="rounded-2xl border-2 border-dashed border-accent bg-surface px-10 py-8 text-center shadow-xl">
            <Upload size={26} className="mx-auto text-accent" />
            <div className="mt-3 text-[15px] font-semibold">Drop to add to {current?.name ?? (view === 'unsorted' ? 'Unsorted' : 'your library')}</div>
          </div>
        </div>
      )}

      {open && (
        <AssetViewer
          asset={lib.items.find((a) => a.id === open.id) ?? open}
          folders={lib.folders}
          onClose={() => setOpen(null)}
          onCopy={copy}
          onMove={move}
          onDelete={remove}
          onRename={async (a, name) => {
            await api.updateAsset(a.id, { name });
            await reload();
          }}
        />
      )}
    </div>
  );
}

/**
 * The built-in Form collection: six recolourable SVGs. The accent is a CSS variable on the
 * grid (live preview); Copy and Download bake the chosen hex in so Figma gets real colours.
 */
function FormCollection() {
  const toast = useToast();
  const [accent, setAccent] = useState(() => {
    try {
      return localStorage.getItem('illustrations:accent') ?? DEFAULT_ACCENT;
    } catch {
      return DEFAULT_ACCENT;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('illustrations:accent', accent);
    } catch {
      /* private window */
    }
  }, [accent]);
  const preset = ILLUSTRATION_ACCENTS.some((a) => a.value === accent);
  const name = ILLUSTRATION_ACCENTS.find((a) => a.value === accent)?.name ?? accent;

  const copySvg = async (piece: (typeof COLLECTION)[number]) => {
    await copyText(bake(piece.svg, accent));
    toast(`“${piece.title}” copied as SVG · ${name} accent · paste in Figma`);
  };
  const download = (piece: (typeof COLLECTION)[number]) => {
    const url = URL.createObjectURL(new Blob([bake(piece.svg, accent)], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${piece.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-10 flex flex-col gap-5 border-t border-line pt-8">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Form collection</h2>
            <span className="label-caps">Vol. 01</span>
          </div>
          <p className="mt-1 text-[13px] text-muted">Six illustrations for the moments between getting started and getting there. Copies are baked with the accent you pick.</p>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <span className="text-[12px] text-muted">Accent</span>
          {ILLUSTRATION_ACCENTS.map((a) => (
            <button
              key={a.value}
              onClick={() => setAccent(a.value)}
              aria-label={`${a.name} accent`}
              aria-pressed={accent === a.value}
              className={`size-6 rounded-full border-2 border-canvas transition-shadow ${accent === a.value ? 'outline outline-2 outline-offset-2 outline-accent' : 'outline outline-1 outline-line hover:outline-muted'}`}
              style={{ background: a.value }}
            />
          ))}
          <label className={`relative size-6 cursor-pointer overflow-hidden rounded-full border-2 border-canvas ${!preset ? 'outline outline-2 outline-offset-2 outline-accent' : 'outline outline-1 outline-line hover:outline-muted'}`} title="Custom accent" style={{ background: preset ? 'conic-gradient(#CE8B6D, #A38BBC, #6F88CE, #8FA96B, #CE8B6D)' : accent }}>
            <input type="color" value={preset ? DEFAULT_ACCENT : accent} onChange={(e) => setAccent(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Custom accent colour" />
          </label>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-x-5 gap-y-7 max-xl:grid-cols-2 max-md:grid-cols-1" style={{ '--illustration-accent': accent } as React.CSSProperties}>
        {COLLECTION.map((piece, i) => (
          <article key={piece.id} className="group/ill min-w-0">
            <div className="overflow-hidden rounded-xl border border-[#E5E8DC] bg-[#FCFCF7] [&_svg]:block [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: piece.svg }} />
            <div className="flex items-start gap-3 pt-3">
              <span className="pt-0.5 font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[14px] font-medium">{piece.title}</h3>
                <p className="mt-0.5 truncate text-[12px] text-muted">{piece.use}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover/ill:opacity-100">
                <button className="icon-btn" onClick={() => copySvg(piece)} title="Copy SVG (accent baked in)" aria-label={`Copy ${piece.title} as SVG`}>
                  <Copy size={14} />
                </button>
                <button className="icon-btn" onClick={() => download(piece)} title="Download SVG" aria-label={`Download ${piece.title}`}>
                  <Download size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function FolderRow({ icon, name, count, active, onClick, onRename, onDelete }: { icon: React.ReactNode; name: string; count: number; active: boolean; onClick: () => void; onRename?: () => void; onDelete?: () => void }) {
  return (
    <div className={`group flex h-9 items-center gap-2.5 rounded-lg pl-2.5 pr-1 text-[13.5px] ${active ? 'bg-tab-active font-medium text-tab-active-text' : 'text-muted hover:bg-hover hover:text-ink'}`}>
      <button className="flex min-w-0 flex-1 items-center gap-2.5 text-left" onClick={onClick}>
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{name}</span>
      </button>
      <span className={`text-[12px] tabular-nums text-muted ${onRename ? 'group-hover:hidden' : ''}`}>{count}</span>
      {onRename && (
        <span className="hidden items-center group-hover:flex">
          <button className="grid size-7 place-items-center rounded-md hover:bg-hover" onClick={onRename} title="Rename" aria-label={`Rename ${name}`}>
            <Pencil size={13} />
          </button>
          <button className="grid size-7 place-items-center rounded-md hover:bg-hover hover:text-[#f97066]" onClick={onDelete} title="Delete folder" aria-label={`Delete ${name}`}>
            <Trash2 size={13} />
          </button>
        </span>
      )}
    </div>
  );
}

function FolderNameInput({ value, onChange, onSave, onCancel, placeholder }: { value: string; onChange: (v: string) => void; onSave: () => void; onCancel: () => void; placeholder?: string }) {
  return (
    <div className="flex items-center gap-1 py-0.5">
      <input
        autoFocus
        className="field h-8 flex-1 text-[13px]"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSave();
          if (e.key === 'Escape') onCancel();
        }}
      />
      <button className="grid size-8 place-items-center rounded-md text-muted hover:bg-hover hover:text-ink" onClick={onSave} aria-label="Save folder">
        <Check size={15} />
      </button>
    </div>
  );
}

function Media({ asset, className, controls }: { asset: Asset; className?: string; controls?: boolean }) {
  const src = api.assetUrl(asset);
  if (isVideo(asset))
    return controls ? (
      <video src={src} className={className} controls autoPlay loop playsInline />
    ) : (
      <video
        src={src}
        className={className}
        muted
        loop
        playsInline
        preload="metadata"
        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
        onMouseLeave={(e) => {
          e.currentTarget.pause();
          e.currentTarget.currentTime = 0;
        }}
      />
    );
  return <img src={src} alt={asset.name} className={className} loading="lazy" draggable={false} />;
}

function AssetTile({ asset: a, folders, onOpen, onCopy, onMove, onDelete }: { asset: Asset; folders: AssetFolder[]; onOpen: () => void; onCopy: () => void; onMove: (to: string | null) => void; onDelete: () => void }) {
  const [menu, setMenu] = useState(false);
  return (
    <figure className="group relative mb-5 break-inside-avoid">
      <div className="tile-canvas relative cursor-zoom-in overflow-hidden" onClick={onOpen}>
        <Media asset={a} className={`block w-full ${a.type === 'image/svg+xml' ? 'p-6' : ''}`} />
        {isVideo(a) && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur group-hover:opacity-0">
            <Play size={10} fill="currentColor" /> Reel
          </span>
        )}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-end opacity-0 transition-opacity group-hover:opacity-100">
          <div className="tile-float pointer-events-auto flex items-center p-0.5" onClick={(e) => e.stopPropagation()}>
            <button className="tile-icon" onClick={onCopy} title="Copy" aria-label="Copy">
              <Copy size={14} />
            </button>
            <a className="tile-icon" href={api.assetUrl(a)} download={`${a.name}.${a.file.split('.').pop()}`} title="Download" aria-label="Download">
              <Download size={14} />
            </a>
            <button className="tile-icon" onClick={() => setMenu(!menu)} title="More" aria-label="More actions">
              <MoreHorizontal size={15} />
            </button>
          </div>
        </div>
        {menu && (
          <div className="absolute right-3 top-12 z-10 w-[200px] overflow-hidden rounded-xl border border-line bg-surface py-1 text-[13px] shadow-lg" onClick={(e) => e.stopPropagation()} onMouseLeave={() => setMenu(false)}>
            <div className="label-caps px-3 pb-1 pt-2">Move to</div>
            {[{ id: null as string | null, name: 'Unsorted' }, ...folders].map((f) => (
              <button
                key={f.id ?? 'none'}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-hover"
                onClick={() => {
                  setMenu(false);
                  if (f.id !== a.folderId) onMove(f.id);
                }}
              >
                <FolderInput size={14} className="text-muted" />
                <span className="flex-1 truncate">{f.name}</span>
                {f.id === a.folderId && <Check size={14} />}
              </button>
            ))}
            <div className="my-1 h-px bg-line" />
            <button className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[#f97066] hover:bg-[#3a1f1d]" onClick={onDelete}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>
      <figcaption className="flex items-baseline justify-between gap-2 px-1 pt-2">
        <span className="truncate text-[13px] font-medium">{a.name}</span>
        <span className="shrink-0 text-[11.5px] uppercase text-muted">{a.file.split('.').pop()}</span>
      </figcaption>
    </figure>
  );
}

function AssetViewer({
  asset: a,
  folders,
  onClose,
  onCopy,
  onMove,
  onDelete,
  onRename,
}: {
  asset: Asset;
  folders: AssetFolder[];
  onClose: () => void;
  onCopy: (a: Asset) => void;
  onMove: (a: Asset, to: string | null) => void;
  onDelete: (a: Asset) => void;
  onRename: (a: Asset, name: string) => void;
}) {
  const [name, setName] = useState(a.name);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-6 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="grid h-full max-h-[860px] w-full max-w-[1240px] grid-cols-[1fr_300px] overflow-hidden rounded-2xl border border-line bg-canvas shadow-2xl">
        <div className="preview-stage grid min-h-0 place-items-center p-8">
          <Media asset={a} controls className={`max-h-full max-w-full rounded-lg object-contain ${a.type === 'image/svg+xml' ? 'min-w-[50%] bg-white p-6' : ''}`} />
        </div>
        <aside className="flex min-h-0 flex-col border-l border-line">
          <div className="flex h-14 items-center justify-end border-b border-line px-3">
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
          <div className="flex flex-col gap-5 overflow-y-auto p-5">
            <label className="flex flex-col gap-1.5">
              <span className="label-caps">Name</span>
              <input className="field" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && name !== a.name && onRename(a, name)} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="label-caps">Folder</span>
              <select className="field" value={a.folderId ?? ''} onChange={(e) => onMove(a, e.target.value || null)}>
                <option value="">Unsorted</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-col gap-1 text-[12.5px] text-muted">
              <span>
                {a.file.split('.').pop()?.toUpperCase()} · {kb(a.size)}
              </span>
              <span>Added {new Date(a.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="flex flex-col gap-2">
              <button className="btn btn-primary h-9 justify-center" onClick={() => onCopy(a)}>
                <Copy size={14} /> {a.type === 'image/svg+xml' ? 'Copy SVG for Figma' : isVideo(a) ? 'Copy link' : 'Copy image'}
              </button>
              <a className="btn h-9 justify-center" href={api.assetUrl(a)} download={`${a.name}.${a.file.split('.').pop()}`}>
                <Download size={14} /> Download
              </a>
              <button className="btn h-9 justify-center text-[#f97066] hover:bg-[#3a1f1d]" onClick={() => onDelete(a)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
