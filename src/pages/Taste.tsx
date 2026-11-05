/**
 * Taste: references in, a visual language out. Add pins, images or videos; pick the ones that share
 * a taste; the app measures them (palette, colour coverage, light/dark, busyness) and queues the
 * reading for Claude Code (mood, type voice, assets, wow move). The confirmed taste previews as a
 * landing page and a system sheet and becomes its own Board file with variables and text styles.
 * Routes: #/taste, #/taste/<profileId>.
 */
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Copy, Droplets, ExternalLink, Loader2, PenTool, Play, Plus, Trash2, Upload, X } from 'lucide-react';
import { Toolbar, countLabel } from '../components/Toolbar';
import { PageHeroContext } from '../layout/AppShell';
import { useHash } from '../lib/route';
import { useToast } from '../lib/toast';
import { measureFiles } from '../taste/measure';
import { AXES, HERO_LAYOUTS, STRATEGIES, measuredCharacter, tasteFontsUrl, tasteToKit, type ColourStrategy, type Measured, type TasteLibrary, type TasteProfile, type TasteReading, type TasteRef } from '../taste/types';
import { Specimen } from '../taste/Specimen';
import { KitHero } from '../styles/KitHero';
import type { Kit } from '../styles/kits';

const fileUrl = (f: string) => `/api/taste/file/${f.split('/').pop()}`;
const isVideo = (f: string) => /\.(mp4|webm)$/i.test(f);
const stillOf = (r: TasteRef) => r.files.find((f) => !isVideo(f) && !/-frames\./.test(f)) ?? r.files.find((f) => !isVideo(f));
const videoOf = (r: TasteRef) => r.files.find(isVideo);

async function jsonOr<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `${res.status}`);
  return res.json();
}

export function TastePage() {
  const hash = useHash();
  const profileId = hash.match(/^#\/?taste\/([a-z0-9-]+)/)?.[1] ?? null;
  const [lib, setLib] = useState<TasteLibrary | null>(null);
  const [profiles, setProfiles] = useState<TasteProfile[]>([]);
  const reload = useCallback(() => {
    fetch('/api/taste').then((r) => jsonOr<TasteLibrary>(r)).then(setLib).catch(() => setLib({ about: '', references: [] }));
    fetch('/api/taste/profiles').then((r) => jsonOr<TasteProfile[]>(r)).then(setProfiles).catch(() => {});
  }, []);
  useEffect(() => {
    reload();
    // Claude Code writes readings into the profile files; pick them up when the window comes back
    window.addEventListener('focus', reload);
    return () => window.removeEventListener('focus', reload);
  }, [reload]);
  if (!lib) return <div className="p-6 text-muted">Loading…</div>;
  if (profileId) return <ProfileView key={profileId} id={profileId} lib={lib} onChange={reload} />;
  return <LibraryView lib={lib} profiles={profiles} reload={reload} setLib={setLib} />;
}

/* ---------------- library ---------------- */

const TRAITS = ['colour', 'typography', 'assets', 'motion'] as const;

/** a taste name from its references: the part before "·", "(" or "," */
const shortName = (r: TasteRef) => r.name.split(/\s+[·(|]|,|\s[-–]\s/)[0].trim();

/** Studio's card button */
const cardBtn = 'inline-flex h-8 shrink-0 items-center whitespace-nowrap gap-2 rounded-lg border border-line bg-canvas px-3 text-[12.5px] font-medium text-ink transition-colors hover:border-accent/50 hover:text-accent';
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function LibraryView({ lib, profiles, reload, setLib }: { lib: TasteLibrary; profiles: TasteProfile[]; reload: () => void; setLib: (l: TasteLibrary) => void }) {
  const toast = useToast();
  // the tab you last used; until you pick one, Tastes once any exist
  const [picked, setPicked] = useState<'tastes' | 'refs' | null>(() => {
    try {
      const v = localStorage.getItem('taste:view');
      return v === 'tastes' || v === 'refs' ? v : null;
    } catch {
      return null;
    }
  });
  const view = picked ?? (profiles.length ? 'tastes' : 'refs');
  const setView = (v: 'tastes' | 'refs') => {
    setPicked(v);
    try {
      localStorage.setItem('taste:view', v);
    } catch {
      /* private window */
    }
  };
  const [q, setQ] = useState('');
  const [trait, setTrait] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [sel, setSel] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const addPins = async (text: string) => {
    const urls = text.split(/\s+/).filter((u) => /^https?:\/\//.test(u));
    if (!urls.length) return false;
    let ok = 0;
    for (const [i, url] of urls.entries()) {
      setBusy(`Importing ${i + 1} of ${urls.length}…`);
      try {
        await fetch('/api/taste/refs/pin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url }) }).then((r) => jsonOr(r));
        ok++;
      } catch (e) {
        toast(`${url.slice(0, 48)}… ${(e as Error).message}`);
      }
    }
    setBusy(null);
    if (ok) (toast(`${ok} reference${ok > 1 ? 's' : ''} added`), setView('refs'), reload());
    return ok > 0;
  };
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy('Uploading…');
    for (const f of [...files]) await fetch(`/api/taste/refs/upload?name=${encodeURIComponent(f.name)}`, { method: 'POST', headers: { 'content-type': f.type || 'application/octet-stream' }, body: f }).then((r) => jsonOr(r)).catch((e) => toast((e as Error).message));
    setBusy(null);
    setView('refs');
    reload();
  };
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const read = async () => {
    const refs = lib.references.filter((r) => sel.includes(r.id));
    if (!refs.length) return;
    const title = refs.map(shortName).slice(0, 2).join(' + ') || 'New taste';
    let id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'taste';
    if (profiles.some((p) => p.id === id)) id = `${id}-${Date.now().toString(36).slice(-4)}`;
    const measured: Record<string, Measured> = {};
    for (const [i, r] of refs.entries()) {
      setBusy(`Measuring ${i + 1} of ${refs.length}`);
      try {
        measured[r.id] = await measureFiles(r.files.map(fileUrl));
      } catch (e) {
        toast(`${r.name}: ${(e as Error).message}`);
      }
    }
    const now = new Date().toISOString();
    const p: TasteProfile = { id, name: title, refs: refs.map((r) => r.id), status: 'requested', measured, createdAt: now, updatedAt: now };
    await fetch(`/api/taste/profiles/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p) });
    setBusy(null);
    window.location.hash = `/taste/${id}`;
  };

  const ql = q.trim().toLowerCase();
  const refsShown = lib.references.filter((r) => (!trait || r.traits.includes(trait)) && (!ql || [r.name, ...r.traits, ...r.take, r.kapilNote ?? ''].join(' ').toLowerCase().includes(ql)));
  const tastesShown = profiles.filter((p) => !ql || [p.name, p.category ?? '', p.reading?.summary ?? ''].join(' ').toLowerCase().includes(ql));
  const opened = lib.references.find((r) => r.id === open);

  return (
    <div className="flex flex-col pb-28">
      <Toolbar
        search={{
          value: q,
          onChange: setQ,
          placeholder: view === 'tastes' ? 'Search tastes…' : 'Search references…',
          count: view === 'tastes' ? countLabel(tastesShown.length, 'taste') : countLabel(refsShown.length, 'reference'),
        }}
        below={
          view === 'refs' && (
            <div className="seg-group" role="tablist" aria-label="Trait">
              {[null, ...TRAITS].map((t) => (
                <button key={t ?? 'all'} role="tab" aria-selected={trait === t} className="seg capitalize" data-active={trait === t} onClick={() => setTrait(t)}>
                  {t ?? 'All'}
                </button>
              ))}
            </div>
          )
        }
      >
        <div className="seg-group" role="tablist" aria-label="View">
          <button role="tab" aria-selected={view === 'tastes'} className="seg" data-active={view === 'tastes'} onClick={() => setView('tastes')}>
            Tastes <span className="seg-count">{profiles.length}</span>
          </button>
          <button role="tab" aria-selected={view === 'refs'} className="seg" data-active={view === 'refs'} onClick={() => setView('refs')}>
            References <span className="seg-count">{lib.references.length}</span>
          </button>
        </div>
        {busy && (
          <span className="flex items-center gap-2 text-[13px] text-muted">
            <Loader2 size={15} className="animate-spin" /> {busy}
          </span>
        )}
        <button className="btn h-9" onClick={() => fileInput.current?.click()} disabled={!!busy}>
          <Upload size={15} /> Upload
        </button>
        <button className="btn btn-primary h-9" onClick={() => setAdding(true)} disabled={!!busy}>
          <Plus size={15} /> Add pins
        </button>
        <input ref={fileInput} type="file" accept="image/*,video/mp4,video/webm" multiple hidden onChange={(e) => (upload(e.target.files), (e.target.value = ''))} />
      </Toolbar>

      <div className="flex flex-col gap-6 p-6">
      {view === 'tastes' ? (
        !profiles.length ? (
          <Empty title="No tastes yet" onAction={() => setView('refs')} action="Pick references">
            A taste is read from references that share one feeling. Open References, select a few, and read the taste.
          </Empty>
        ) : !tastesShown.length ? (
          <span className="text-[13px] text-muted">No taste matches “{q}”.</span>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-4">
            {tastesShown.map((p) => (
              <TasteTile key={p.id} p={p} refs={p.refs.map((rid) => lib.references.find((r) => r.id === rid)).filter((r): r is TasteRef => !!r)} />
            ))}
          </div>
        )
      ) : !lib.references.length ? (
        <Empty title="Start your taste set" onAction={() => setAdding(true)} action="Add pins">
          Paste Pinterest pin links or upload screenshots and videos of work that catches your eye.
        </Empty>
      ) : !refsShown.length ? (
        <span className="text-[13px] text-muted">Nothing matches.</span>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {refsShown.map((r) => (
            <RefCard key={r.id} r={r} selected={sel.includes(r.id)} onSelect={() => toggle(r.id)} onOpen={() => setOpen(r.id)} />
          ))}
        </div>
      )}
      </div>

      {/* selection: a compact bar floating at the bottom */}
      {view === 'refs' && sel.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center">
          <div className="fade-in pointer-events-auto flex items-center gap-3 rounded-2xl border border-line bg-header p-2 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)]">
            <div className="flex pl-1">
              {sel.slice(0, 4).map((id, i) => {
                const r = lib.references.find((x) => x.id === id);
                const s = r && stillOf(r);
                return s ? <img key={id} src={fileUrl(s)} alt="" className="size-9 rounded-lg object-cover ring-2 ring-header" style={{ marginLeft: i ? -10 : 0 }} /> : null;
              })}
            </div>
            <span className="text-[13.5px] font-medium tabular-nums">{sel.length} selected</span>
            <button className="btn h-9" onClick={() => setSel([])}>
              Clear
            </button>
            <button className="btn btn-primary h-9 px-4" onClick={read} disabled={!!busy}>
              <Droplets size={15} /> Read the taste
            </button>
          </div>
        </div>
      )}

      {adding && <AddPins close={() => setAdding(false)} onAdd={addPins} />}

      {opened && (
        <RefDrawer
          r={opened}
          close={() => setOpen(null)}
          onSave={async (patch) => {
            const next = await fetch(`/api/taste/refs/${opened.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch) }).then((x) => jsonOr<TasteRef>(x));
            setLib({ ...lib, references: lib.references.map((x) => (x.id === next.id ? next : x)) });
          }}
          onDelete={async () => {
            if (!confirm(`Remove “${opened.name}” and its files?`)) return;
            await fetch(`/api/taste/refs/${opened.id}`, { method: 'DELETE' });
            setOpen(null);
            setSel((s) => s.filter((x) => x !== opened.id));
            reload();
          }}
        />
      )}
    </div>
  );
}

function Empty({ title, children, action, onAction }: { title: string; children: ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-8">
      <h2 className="font-display text-[24px] font-medium tracking-[-0.03em]">{title}</h2>
      <p className="max-w-[460px] text-[13.5px] leading-relaxed text-muted">{children}</p>
      <button className="btn btn-primary mt-2 h-9 px-4" onClick={onAction}>
        {action}
      </button>
    </div>
  );
}

function AddPins({ close, onAdd }: { close: () => void; onAdd: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [close]);
  const n = text.split(/\s+/).filter((u) => /^https?:\/\//.test(u)).length;
  const go = async () => {
    setBusy(true);
    if (await onAdd(text)) close();
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-6" onClick={close}>
      <div className="fade-in flex w-full max-w-[520px] flex-col gap-4 rounded-2xl border border-line bg-canvas p-6 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add pins">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[16px] font-semibold">Add pins</h2>
          <p className="text-[13px] leading-relaxed text-muted">Paste one or more Pinterest pin links. Images, videos and the original source come in.</p>
        </div>
        <textarea autoFocus className="field min-h-[120px] py-3 font-mono text-[12.5px] leading-relaxed" placeholder={'https://in.pinterest.com/pin/…\nhttps://in.pinterest.com/pin/…'} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && go()} />
        <div className="flex items-center justify-end gap-2">
          <span className="mr-auto text-[12.5px] text-muted">{n ? `${n} link${n > 1 ? 's' : ''}` : 'One per line'}</span>
          <button className="btn" onClick={close}>
            Cancel
          </button>
          <button className="btn btn-primary disabled:opacity-50" onClick={go} disabled={!n || busy}>
            {busy && <Loader2 size={14} className="animate-spin" />} Add {n > 1 ? `${n} pins` : 'pin'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** a taste, in Studio's card anatomy: tag + status, title, meta, its colours, actions */
function TasteTile({ p, refs }: { p: TasteProfile; refs: TasteRef[] }) {
  const colours = [...new Set(p.reading ? (Object.values(p.reading.colour.roles).filter((c) => /^#/.test(String(c))) as string[]) : Object.values(p.measured).flatMap((m) => m.palette.slice(0, 6).map((x) => x.hex)))].slice(0, 8);
  return (
    <div className="relative flex min-h-[208px] flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
      <a href={`#/taste/${p.id}`} className="absolute inset-0 rounded-2xl" aria-label={`Open ${p.name}`} />
      <div className="flex h-6 items-center gap-2">
        <span className="rounded-[6px] border border-accent/45 px-2 py-[4px] text-[10px] font-semibold uppercase leading-none tracking-[0.13em] text-accent">{p.category ?? 'Taste'}</span>
        <StatusChip p={p} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[20px] font-medium leading-snug tracking-[-0.02em] text-ink">{p.name}</h3>
        <p className="text-[12.5px] text-muted">
          {countLabel(p.refs.length, 'reference')} · Updated {fmtDay(p.updatedAt)}
        </p>
      </div>
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex h-8 overflow-hidden rounded-lg">
          {colours.map((c) => (
            <span key={c} className="flex-1" style={{ background: c }} title={c} />
          ))}
        </div>
        <div className="flex items-center gap-2 border-t border-line pt-3">
          <a href={`#/taste/${p.id}`} className={`relative z-10 ${cardBtn}`}>
            {p.reading ? 'Open taste card' : 'Open'}
          </a>
          <div className="relative z-10 ml-auto flex -space-x-2">
            {refs.slice(0, 4).map((r) => {
              const s = stillOf(r);
              return s ? <img key={r.id} src={fileUrl(s)} alt="" title={r.name} className="size-8 rounded-lg object-cover ring-2 ring-surface" /> : null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusChip({ p }: { p: TasteProfile }) {
  return p.status === 'read' ? (
    <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-tab-active px-2 py-[3px] text-[11px] font-medium text-accent">
      <span className="size-1.5 rounded-full bg-accent" /> Read
    </span>
  ) : (
    <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#5c4a22] bg-[#2a2416] px-2 py-[3px] text-[11px] font-medium text-[#f1c45c]">
      <span className="size-1.5 rounded-full bg-[#f1c45c]" /> Waiting for reading
    </span>
  );
}

function Swatches({ colours, size = 22 }: { colours: string[]; size?: number }) {
  return (
    <div className="flex">
      {colours.map((c, i) => (
        <span key={i} className="rounded-full ring-2 ring-surface" style={{ width: size, height: size, background: c, marginLeft: i ? -6 : 0 }} title={c} />
      ))}
    </div>
  );
}

function RefCard({ r, selected, onSelect, onOpen }: { r: TasteRef; selected: boolean; onSelect: () => void; onOpen: () => void }) {
  const still = stillOf(r);
  const video = videoOf(r);
  const vid = useRef<HTMLVideoElement>(null);
  return (
    <div className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-surface transition-colors ${selected ? 'border-accent' : 'border-line hover:border-muted'}`}>
      <button className="relative aspect-[4/3] overflow-hidden bg-thumb" onClick={onSelect} onMouseEnter={() => vid.current?.play().catch(() => {})} onMouseLeave={() => vid.current?.pause()} aria-pressed={selected} aria-label={`Select ${r.name}`}>
        {video ? <video ref={vid} src={fileUrl(video)} poster={still ? fileUrl(still) : undefined} muted loop playsInline preload="metadata" className="size-full object-cover" /> : still ? <img src={fileUrl(still)} alt="" className="size-full object-cover" loading="lazy" /> : null}
        {video && (
          <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] text-white">
            <Play size={10} fill="currentColor" /> Video
          </span>
        )}
        <span className={`absolute right-2 top-2 grid size-7 place-items-center rounded-full border-2 ${selected ? 'border-accent bg-accent text-on-accent' : 'border-white/70 bg-black/30 text-transparent'}`}>
          <Check size={15} strokeWidth={3} />
        </span>
      </button>
      <button className="flex flex-col gap-1.5 p-3 text-left hover:bg-hover" onClick={onOpen}>
        <span className="truncate text-[14px] font-medium">{r.name}</span>
        <span className="flex min-w-0 items-center gap-1.5 overflow-hidden">
          {/* traits are short tags; anything longer belongs in Take (shown in the detail), never as a pill */}
          {r.traits
            .filter((t) => t.length <= 24)
            .slice(0, 3)
            .map((t) => (
              <span key={t} className="truncate rounded-md bg-hover px-1.5 py-0.5 text-[11px] text-muted first-letter:uppercase">
                {t}
              </span>
            ))}
          {r.yourRating ? (
            <span className="ml-auto shrink-0 text-[11.5px] text-accent">
              {r.yourRating.looks ?? '–'} / {r.yourRating.works ?? '–'}
            </span>
          ) : (
            <span className="ml-auto shrink-0 text-[11.5px] text-muted">Rate</span>
          )}
        </span>
      </button>
    </div>
  );
}

function RefDrawer({ r, close, onSave, onDelete }: { r: TasteRef; close: () => void; onSave: (patch: Partial<TasteRef>) => Promise<void>; onDelete: () => void }) {
  const [rating, setRating] = useState(r.yourRating ?? { looks: null, works: null, why: '' });
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [close]);
  const video = videoOf(r);
  const still = stillOf(r);
  const frames = r.files.find((f) => /-frames\./.test(f));
  const save = async (next = rating) => {
    await onSave({ yourRating: next });
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  };
  const score = (key: 'looks' | 'works') => (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12.5px] text-muted">{key === 'looks' ? 'Looks' : 'Works'}</span>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button key={n} className={`grid size-8 place-items-center rounded-md border text-[13px] ${rating[key] === n ? 'border-accent bg-accent text-on-accent' : 'border-line hover:bg-hover'}`} onClick={() => { const next = { ...rating, [key]: rating[key] === n ? null : n }; setRating(next); save(next); }}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={close}>
      <aside className="fade-in flex h-full w-full max-w-[880px] flex-col overflow-y-auto border-l border-line bg-canvas" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={r.name}>
        <div className="flex items-center gap-3 border-b border-line px-6 py-4">
          <span className="truncate text-[17px] font-semibold">{r.name}</span>
          {r.pin && (
            <a className="icon-btn" href={r.pin} target="_blank" rel="noreferrer" title="Open pin">
              <ExternalLink size={16} />
            </a>
          )}
          <button className="icon-btn ml-auto" onClick={onDelete} title="Remove reference">
            <Trash2 size={16} />
          </button>
          <button className="icon-btn" onClick={close} aria-label="Close" autoFocus>
            <X size={18} />
          </button>
        </div>
        <div className="flex flex-col gap-6 p-6">
          <div className="overflow-hidden rounded-xl bg-black">{video ? <video src={fileUrl(video)} controls autoPlay muted loop playsInline className="mx-auto max-h-[62vh]" /> : still ? <img src={fileUrl(still)} alt="" className="mx-auto max-h-[62vh]" /> : null}</div>
          {frames && <img src={fileUrl(frames)} alt="Frames across the video" className="rounded-lg" />}
          {r.source && (
            <a href={r.source} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[13.5px] text-muted hover:text-ink">
              Source: {r.source.replace(/^https?:\/\//, '').slice(0, 70)} <ArrowUpRight size={14} />
            </a>
          )}
          <section className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2">
              <span className="label-caps">Your rating</span>
              {saved && <span className="text-[12px] text-accent">Saved</span>}
            </div>
            {score('looks')}
            {score('works')}
            <textarea className="field min-h-[72px] py-2" placeholder="Why? What do you love, what doesn't work?" value={rating.why} onChange={(e) => setRating({ ...rating, why: e.target.value })} onBlur={() => save()} />
          </section>
          {r.kapilNote && <Note title="Your note">{r.kapilNote}</Note>}
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <List title="Take" items={r.take} empty="Filled when the taste is read." />
            <List title="Don't copy" items={r.issues} empty="Filled when the taste is read." />
          </div>
        </div>
      </aside>
    </div>
  );
}

const Note = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <span className="label-caps">{title}</span>
    <p className="text-[14px] leading-relaxed">{children}</p>
  </div>
);
const List = ({ title, items, empty }: { title: string; items: string[]; empty: string }) => (
  <div className="flex flex-col gap-2 rounded-xl border border-line p-4">
    <span className="label-caps">{title}</span>
    {items.length ? (
      <ul className="flex list-disc flex-col gap-1.5 pl-4 text-[13.5px] leading-relaxed">
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    ) : (
      <span className="text-[13px] text-muted">{empty}</span>
    )}
  </div>
);

/* ---------------- one taste ---------------- */

function ProfileView({ id, lib, onChange }: { id: string; lib: TasteLibrary; onChange: () => void }) {
  const toast = useToast();
  const [p, setP] = useState<TasteProfile | null>(null);
  const [missing, setMissing] = useState(false);
  const [tab, setTab] = useState<'landing' | 'system'>('landing');
  const [exporting, setExporting] = useState(false);
  const timer = useRef<number>(0);
  const dirty = useRef(false);

  const load = useCallback(() => {
    if (dirty.current) return;
    fetch(`/api/taste/profiles/${id}`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setP, () => setMissing(true));
  }, [id]);
  useEffect(() => {
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);

  const update = (fn: (p: TasteProfile) => TasteProfile) => {
    setP((cur) => {
      if (!cur) return cur;
      const next = { ...fn(cur), updatedAt: new Date().toISOString() };
      dirty.current = true;
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        fetch(`/api/taste/profiles/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(next) }).finally(() => (dirty.current = false));
      }, 500);
      return next;
    });
  };
  const edit = (fn: (r: TasteReading) => void) => update((cur) => {
    const r = structuredClone(cur.reading!);
    fn(r);
    return { ...cur, reading: r };
  });

  const kit = useMemo(() => (p ? tasteToKit(p) : null), [p]);
  useEffect(() => {
    if (!p?.reading) return;
    const el = (document.getElementById('taste-fonts') as HTMLLinkElement) ?? Object.assign(document.createElement('link'), { id: 'taste-fonts', rel: 'stylesheet' });
    el.href = tasteFontsUrl(p.reading);
    document.head.appendChild(el);
  }, [p?.reading?.type.display.family, p?.reading?.type.body.family, p?.reading?.type.display.weight, p?.reading?.type.mono]); // eslint-disable-line react-hooks/exhaustive-deps

  const setHero = useContext(PageHeroContext);
  const heroName = p?.name;
  const heroSub = p ? (p.reading?.summary ?? `${countLabel(p.refs.length, 'reference')} measured · waiting for the reading`) : undefined;
  const heroKicker = p?.reading ? (p.category ?? 'Taste') : 'Waiting';
  useEffect(() => {
    if (!heroName) return;
    setHero({ kicker: heroKicker, headline: heroName, sub: heroSub, onBack: () => (window.location.hash = '/taste') });
    return () => setHero(null);
  }, [heroName, heroSub, heroKicker, setHero]);

  if (missing) return <div className="p-6 text-muted">That taste doesn’t exist. <a href="#/taste" className="underline">Back to Taste</a></div>;
  if (!p) return <div className="p-6 text-muted">Loading…</div>;
  const refs = p.refs.map((rid) => lib.references.find((r) => r.id === rid)).filter((r): r is TasteRef => !!r);
  const ask = `Read taste “${p.name}” (${p.id})`;

  const toBoard = async () => {
    if (!kit || !p.reading) return;
    setExporting(true);
    try {
      const { kitToBoard } = await import('../studio/toBoard');
      const reading = p.reading;
      const boardId = await kitToBoard({ id: `taste-${p.id}`, name: p.name, kit, screens: [{ name: 'Landing', C: ({ k }) => <KitHero kit={k} /> }, { name: 'System', C: ({ k }) => <Specimen k={k} r={reading} /> }] });
      window.location.hash = `/board/${boardId}`;
    } catch (e) {
      toast(`Board file failed: ${(e as Error).message}`);
    } finally {
      setExporting(false);
    }
  };
  const remove = async () => {
    if (!confirm(`Delete the taste “${p.name}”? References stay.`)) return;
    await fetch(`/api/taste/profiles/${p.id}`, { method: 'DELETE' });
    onChange();
    window.location.hash = '/taste';
  };

  return (
    <div className="flex flex-col gap-6 px-8 pb-16 pt-6 max-lg:px-6">
      {/* one plain row under the header, like a Styles detail: where it came from, then the actions */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[12.5px] text-muted">Read from</span>
        {refs.map((r) => {
          const s = stillOf(r);
          return (
            <span key={r.id} className="flex h-9 items-center gap-2 rounded-lg border border-line bg-surface pl-1 pr-3">
              {s && <img src={fileUrl(s)} alt="" className="size-7 rounded-md object-cover" />}
              <span className="max-w-[200px] truncate text-[12.5px]">{shortName(r)}</span>
            </span>
          );
        })}
        <div className="ml-auto flex items-center gap-2">
          <button className="btn h-9 px-4" onClick={remove} title="Delete this taste (references stay)">
            <Trash2 size={15} /> Delete
          </button>
          <button className="btn btn-primary h-9 px-4 disabled:opacity-50" onClick={toBoard} disabled={!p.reading || exporting} title={p.reading ? 'Install as variables, text styles and frames in a new Board file' : 'Available once the taste is read'}>
            {exporting ? <Loader2 size={15} className="animate-spin" /> : <PenTool size={15} />} Create Board file
          </button>
        </div>
      </div>

      {!p.reading ? (
        <Waiting p={p} refs={refs} ask={ask} update={update} />
      ) : (
        kit && (
          <div className="grid grid-cols-[minmax(340px,420px)_minmax(0,1fr)] items-start gap-6 max-xl:grid-cols-1">
            <TasteCard p={p} edit={edit} update={update} />
            <div className="sticky top-6 flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center gap-3">
                <span className="label-caps">Preview</span>
                <div className="seg-group ml-auto" role="tablist">
                  {(['landing', 'system'] as const).map((t) => (
                    <button key={t} className="seg" data-active={tab === t} onClick={() => setTab(t)} role="tab" aria-selected={tab === t}>
                      {t === 'landing' ? 'Landing page' : 'System sheet'}
                    </button>
                  ))}
                </div>
              </div>
              <Scaled>{tab === 'landing' ? <KitHero kit={kit} /> : <Specimen k={kit} r={p.reading} />}</Scaled>
              <span className="text-[12.5px] text-muted">Edits on the left update this live. Create Board file installs the taste as variables, text styles and these two frames.</span>
            </div>
          </div>
        )
      )}
    </div>
  );
}

/** Before the reading: one column of equal-width cards (each reference, then the first guess) beside the next-step panel. */
function Waiting({ p, refs, ask, update }: { p: TasteProfile; refs: TasteRef[]; ask: string; update: (fn: (p: TasteProfile) => TasteProfile) => void }) {
  const toast = useToast();
  const guess = measuredCharacter(Object.values(p.measured));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] items-stretch gap-6 max-xl:grid-cols-1">
      <div className="flex flex-col gap-6">
        {refs.map((r) => {
          const m = p.measured[r.id];
          const s = stillOf(r);
          if (!m) return null;
          return (
            <div key={r.id} className="grid flex-1 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-stretch gap-6 rounded-2xl border border-line bg-surface p-6 max-lg:grid-cols-1">
              {s && <img src={fileUrl(s)} alt="" className="h-full min-h-[280px] w-full rounded-xl bg-thumb object-cover" />}
              <div className="flex min-w-0 flex-col justify-between gap-5 py-1">
                <div className="flex flex-col gap-1">
                  <span className="label-caps">{m.frames > 1 ? `Measured from ${m.frames} video frames` : 'Measured from the pixels'}</span>
                  <h3 className="truncate font-display text-[20px] font-medium tracking-[-0.02em]">{r.name}</h3>
                </div>
                <div className="flex h-8 overflow-hidden rounded-lg">
                  {m.palette.map((c) => (
                    <span key={c.hex} style={{ background: c.hex, flex: c.share }} title={`${c.hex} · ${Math.round(c.share * 100)}%`} />
                  ))}
                </div>
                <dl className="grid grid-cols-3 gap-x-6 gap-y-3 text-[12.5px]">
                  <Stat k="Neutral" v={`${Math.round(m.neutralShare * 100)}%`} />
                  <Stat k="Dark" v={`${Math.round(m.darkShare * 100)}%`} />
                  <Stat k="Light" v={`${Math.round(m.lightShare * 100)}%`} />
                  <Stat k="Colourful" v={m.colourfulness} />
                  <Stat k="Chroma" v={m.chroma} />
                  <Stat k="Busy" v={m.busyness} />
                </dl>
              </div>
            </div>
          );
        })}
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-col gap-1">
            <span className="label-caps">First guess from the pixels</span>
            <span className="text-[12.5px] text-muted">Three come straight from the pixels. Flat or dimensional, calm or energetic, serious or playful need the reading.</span>
          </div>
          <div className="flex flex-col gap-1">
            {AXES.map((a) => (
              <Axis key={a.id} lo={a.lo} hi={a.hi} value={guess[a.id]} />
            ))}
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-col gap-3">
          <Field label="Name">
            <input className="field h-10" value={p.name} onChange={(e) => update((c) => ({ ...c, name: e.target.value }))} />
          </Field>
          <Field label="For what">
            <input className="field h-10" placeholder="e.g. fintech app, news site" value={p.category ?? ''} onChange={(e) => update((c) => ({ ...c, category: e.target.value || undefined }))} />
          </Field>
        </div>
        <ol className="flex flex-col gap-6 border-t border-line pt-6">
          <Step n={1} state="done" title="Measured">
            Palette, colour coverage, light and dark, busyness.
          </Step>
          <Step n={2} state="now" title="Reading">
            Mood, type voice, assets and the wow move need a designer’s eye. Send this to Claude Code; the page updates when you come back.
            <span className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-canvas p-1 pl-3">
              <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink" title={ask}>
                {ask}
              </code>
              <button className="btn btn-primary h-8 shrink-0" onClick={() => (navigator.clipboard.writeText(ask), toast('Copied: paste it to Claude Code'))}>
                <Copy size={14} /> Copy
              </button>
            </span>
          </Step>
          <Step n={3} state="next" title="Confirm and use">
            Adjust the taste card, then create a Board file with its variables, text styles and components.
          </Step>
        </ol>
      </aside>
    </div>
  );
}

function Step({ n, state, title, children }: { n: number; state: 'done' | 'now' | 'next'; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
      <span className={`grid size-7 place-items-center rounded-full text-[12.5px] font-semibold ${state === 'done' ? 'bg-accent text-on-accent' : state === 'now' ? 'border border-accent text-accent' : 'border border-line text-muted'}`}>{state === 'done' ? <Check size={14} strokeWidth={3} /> : n}</span>
      <div className={`flex min-w-0 flex-col gap-1 ${state === 'next' ? 'opacity-60' : ''}`}>
        <span className="flex items-center gap-2 text-[14px] font-medium">
          {title}
          {state === 'now' && <Loader2 size={13} className="animate-spin text-accent" />}
        </span>
        <span className="flex min-w-0 flex-col text-[13px] leading-relaxed text-muted">{children}</span>
      </div>
    </li>
  );
}

const Stat = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="flex flex-col">
    <dt className="text-muted">{k}</dt>
    <dd className="text-[14px] font-medium">{v}</dd>
  </div>
);

function Axis({ lo, hi, value, measured, onChange }: { lo: string; hi: string; value?: number; measured?: number; onChange?: (v: number) => void }) {
  return (
    <div className="grid h-7 grid-cols-[92px_1fr_92px] items-center gap-3 text-[12.5px]">
      <span className="text-right text-muted">{lo}</span>
      {value === undefined ? (
        /* what pixels can't tell: left for the reading */
        <div className="relative flex h-full items-center">
          <span className="w-full border-t border-dashed border-line" />
          <span className="absolute left-1/2 -translate-x-1/2 bg-surface px-2 text-[11.5px] text-muted">set by the reading</span>
        </div>
      ) : (
        <div className="relative">
          <input type="range" min={0} max={100} value={value} disabled={!onChange} onChange={(e) => onChange?.(Number(e.target.value))} className="w-full accent-[var(--color-accent)]" aria-label={`${lo} to ${hi}`} />
          {measured !== undefined && <span className="pointer-events-none absolute -top-1 h-2 w-0.5 bg-muted" style={{ left: `${measured}%` }} title={`Measured: ${measured}`} />}
        </div>
      )}
      <span className="text-muted">{hi}</span>
    </div>
  );
}

/* ---------------- the taste card (editable reading) ---------------- */

const COLOUR_ROLES: [keyof Kit['colors'], string][] = [
  ['bg', 'Background'],
  ['surface', 'Surface'],
  ['raised', 'Raised'],
  ['ink', 'Ink'],
  ['muted', 'Muted'],
  ['primary', 'Primary'],
  ['onPrimary', 'On primary'],
  ['accent', 'Accent'],
  ['glow', 'Glow'],
  ['success', 'Success'],
  ['danger', 'Danger'],
];

function TasteCard({ p, edit, update }: { p: TasteProfile; edit: (fn: (r: TasteReading) => void) => void; update: (fn: (p: TasteProfile) => TasteProfile) => void }) {
  const r = p.reading!;
  const guess = measuredCharacter(Object.values(p.measured));
  return (
    <div className="flex flex-col gap-6">
      <Block title="The taste">
        <input className="field h-10 text-[15px] font-medium" value={p.name} onChange={(e) => update((c) => ({ ...c, name: e.target.value }))} aria-label="Taste name" />
        <textarea className="field min-h-[84px] py-2 text-[14px] leading-relaxed" value={r.summary} onChange={(e) => edit((x) => void (x.summary = e.target.value))} />
        <input className="field h-9" placeholder="For what? e.g. fintech app" value={p.category ?? ''} onChange={(e) => update((c) => ({ ...c, category: e.target.value || undefined }))} />
      </Block>

      {r.conflicts.length > 0 && (
        <Block title="Decide">
          {r.conflicts.map((c, i) => (
            <div key={i} className="flex flex-col gap-2">
              <span className="text-[13.5px]">{c.topic}</span>
              <div className="flex flex-wrap gap-2">
                {c.options.map((o) => (
                  <button key={o} className={`rounded-lg border px-3 py-1.5 text-left text-[12.5px] ${c.pick === o ? 'border-accent bg-tab-active' : 'border-line hover:bg-hover'}`} onClick={() => edit((x) => void (x.conflicts[i].pick = o))}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Block>
      )}

      <Block title="Character">
        {AXES.map((a) => (
          <Axis key={a.id} lo={a.lo} hi={a.hi} value={r.character[a.id]} measured={guess[a.id]} onChange={(v) => edit((x) => void (x.character[a.id] = v))} />
        ))}
        <span className="text-[12px] text-muted">The tick marks what the pixels measured. The sliders steer how new screens get designed.</span>
      </Block>

      <Block title="Colour">
        <select className="field h-9" value={r.colour.strategy} onChange={(e) => edit((x) => void (x.colour.strategy = e.target.value as ColourStrategy))}>
          {Object.entries(STRATEGIES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-4 gap-2">
          {COLOUR_ROLES.map(([role, label]) => {
            const v = String(r.colour.roles[role] ?? '');
            const solid = /^#[0-9a-f]{6}$/i.test(v);
            return (
              <label key={role} className="flex flex-col gap-1">
                <span className="relative h-10 overflow-hidden rounded-md border border-line" style={{ background: v }}>
                  {solid && <input type="color" value={v} onChange={(e) => edit((x) => void ((x.colour.roles as unknown as Record<string, string>)[role] = e.target.value.toUpperCase()))} className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={label} />}
                </span>
                <span className="truncate text-[11.5px] text-muted">{label}</span>
              </label>
            );
          })}
        </div>
        <Field label="Mode">
          <select className="field h-9" value={r.mode} onChange={(e) => edit((x) => void (x.mode = e.target.value as 'light' | 'dark'))}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </Field>
        <p className="text-[13px] leading-relaxed text-muted">{r.colour.note}</p>
      </Block>

      <Block title="Type">
        <div className="grid grid-cols-[1fr_72px_80px] gap-2">
          <Field label="Display font">
            <input className="field h-9" value={r.type.display.family} onChange={(e) => edit((x) => void (x.type.display.family = e.target.value))} />
          </Field>
          <Field label="Weight">
            <input className="field h-9" type="number" step={100} min={100} max={900} value={r.type.display.weight} onChange={(e) => edit((x) => void (x.type.display.weight = Number(e.target.value)))} />
          </Field>
          <Field label="Tracking">
            <input className="field h-9" type="number" step={0.01} value={r.type.display.tracking} onChange={(e) => edit((x) => void (x.type.display.tracking = Number(e.target.value)))} />
          </Field>
          <Field label="Body font">
            <input className="field h-9" value={r.type.body.family} onChange={(e) => edit((x) => void (x.type.body.family = e.target.value))} />
          </Field>
          <Field label="Weight">
            <input className="field h-9" type="number" step={50} min={100} max={900} value={r.type.body.weight} onChange={(e) => edit((x) => void (x.type.body.weight = Number(e.target.value)))} />
          </Field>
          <Field label="Scale ×">
            <input className="field h-9" type="number" step={0.5} min={1.5} max={10} value={r.type.scale} onChange={(e) => edit((x) => void (x.type.scale = Number(e.target.value)))} />
          </Field>
        </div>
        <div className="flex gap-4 text-[12.5px]">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!r.type.display.italic} onChange={(e) => edit((x) => void (x.type.display.italic = e.target.checked || undefined))} /> Italic display
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!r.type.display.upper} onChange={(e) => edit((x) => void (x.type.display.upper = e.target.checked || undefined))} /> Uppercase display
          </label>
        </div>
        <Bullets items={r.type.moves} />
      </Block>

      <Block title="Shape & depth">
        <div className="grid grid-cols-4 gap-2">
          {(['sm', 'md', 'lg', 'button'] as const).map((k) => (
            <Field key={k} label={k === 'button' ? 'Button' : `Radius ${k}`}>
              <input className="field h-9" type="number" min={0} max={999} value={r.shape.radius[k]} onChange={(e) => edit((x) => void (x.shape.radius[k] = Number(e.target.value)))} />
            </Field>
          ))}
        </div>
        <select className="field h-9" value={r.shape.depth} onChange={(e) => edit((x) => void (x.shape.depth = e.target.value as TasteReading['shape']['depth']))}>
          <option value="flat">Flat: no shadows</option>
          <option value="soft">Soft: gentle shadows</option>
          <option value="layered">Layered: real depth</option>
        </select>
        <p className="text-[13px] leading-relaxed text-muted">{r.shape.note}</p>
      </Block>

      <Block title="The wow move">
        <textarea className="field min-h-[64px] py-2 text-[14px]" value={r.wow.move} onChange={(e) => edit((x) => void (x.wow.move = e.target.value))} />
        {(['hero', 'list', 'form'] as const).map((k) => (
          <Field key={k} label={k === 'hero' ? 'Hero, onboarding, empty states' : k === 'list' ? 'Lists and dashboards' : 'Settings and forms'}>
            <textarea className="field min-h-[48px] py-2 text-[13px]" value={r.wow[k]} onChange={(e) => edit((x) => void (x.wow[k] = e.target.value))} />
          </Field>
        ))}
      </Block>

      <Block title="Assets">
        <Field label="Style">
          <textarea className="field min-h-[48px] py-2 text-[13px]" value={r.assets.style} onChange={(e) => edit((x) => void (x.assets.style = e.target.value))} />
        </Field>
        <Field label="Brief every asset follows">
          <textarea className="field min-h-[72px] py-2 text-[13px]" value={r.assets.brief} onChange={(e) => edit((x) => void (x.assets.brief = e.target.value))} />
        </Field>
        <Field label="Placement">
          <textarea className="field min-h-[48px] py-2 text-[13px]" value={r.assets.placement} onChange={(e) => edit((x) => void (x.assets.placement = e.target.value))} />
        </Field>
      </Block>

      <Block title="Layout & motion">
        <div className="grid grid-cols-3 gap-2">
          {(['section', 'card', 'gap'] as const).map((k) => (
            <Field key={k} label={k === 'section' ? 'Section space' : k === 'card' ? 'Card padding' : 'Gap'}>
              <input className="field h-9" type="number" min={0} step={4} value={r.layout.spacing[k]} onChange={(e) => edit((x) => void (x.layout.spacing[k] = Number(e.target.value)))} />
            </Field>
          ))}
        </div>
        <p className="text-[13px] leading-relaxed text-muted">{r.layout.rhythm}</p>
        <p className="text-[13px] leading-relaxed">
          <span className="text-muted">Motion: </span>
          {r.motion.personality}
        </p>
        <Bullets items={r.motion.moves} />
      </Block>

      <Block title="Guardrails">
        <textarea className="field min-h-[96px] py-2 text-[13px] leading-relaxed" value={r.guardrails.join('\n')} onChange={(e) => edit((x) => void (x.guardrails = e.target.value.split('\n')))} />
        <span className="text-[12px] text-muted">The references’ flaws, turned into rules: the taste without the issues. One per line.</span>
      </Block>

      <Block title="Preview page">
        <Field label="Layout">
          <select className="field h-9" value={r.hero.layout} onChange={(e) => edit((x) => void (x.hero.layout = e.target.value as Kit['hero']['layout']))}>
            {HERO_LAYOUTS.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Headline">
          <input className="field h-9" value={r.hero.headline} onChange={(e) => edit((x) => void (x.hero.headline = e.target.value))} />
        </Field>
        <Field label="Sub">
          <textarea className="field min-h-[48px] py-2 text-[13px]" value={r.hero.sub} onChange={(e) => edit((x) => void (x.hero.sub = e.target.value))} />
        </Field>
      </Block>

      {Object.keys(r.fromRefs).length > 0 && (
        <Block title="Taken from each reference">
          {Object.entries(r.fromRefs).map(([rid, t]) => (
            <p key={rid} className="text-[13px] leading-relaxed">
              <span className="font-medium">{rid}: </span>
              <span className="text-muted">{t}</span>
            </p>
          ))}
        </Block>
      )}
    </div>
  );
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
    <span className="label-caps">{title}</span>
    {children}
  </section>
);
const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex flex-col gap-1">
    <span className="text-[12px] text-muted">{label}</span>
    {children}
  </label>
);
const Bullets = ({ items }: { items: string[] }) =>
  items.length ? (
    <ul className="flex list-disc flex-col gap-1 pl-4 text-[13px] leading-relaxed">
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  ) : null;

/** a 1280 × 800 page scaled to the column width */
function Scaled({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setS(el.clientWidth / 1280);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-xl border border-line" style={{ height: 800 * s }}>
      <div style={{ width: 1280, height: 800, transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'hidden' }}>{children}</div>
    </div>
  );
}
