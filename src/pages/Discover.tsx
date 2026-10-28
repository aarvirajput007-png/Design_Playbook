import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Plus, RefreshCw, Search, TrendingUp, X } from 'lucide-react';
import type { DiscoverEntry, DiscoverResponse } from '../types';
import { api } from '../lib/api';
import { concrete, usePlatform } from '../lib/platform';
import { useToast } from '../lib/toast';
import { MultiSelect, SelectedChips, type MultiOption } from '../components/MultiSelect';
import { Toolbar, countLabel } from '../components/Toolbar';

const PLATFORM_TAG = { web: 'Web', ios: 'iOS', android: 'Android' } as const;
const WEEK = 7 * 24 * 60 * 60 * 1000;

function ago(iso?: string): string {
  if (!iso) return '';
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function Discover() {
  const { platform: choice } = usePlatform();
  const platform = concrete(choice);
  const toast = useToast();
  const [feed, setFeed] = useState<DiscoverResponse | null>(null);
  const [saved, setSaved] = useState<DiscoverEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'latest' | 'saved'>('latest');
  const [tags, setTags] = useState<string[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);

  const load = (refresh = false) => {
    setLoading(true);
    setError('');
    api
      .discover(refresh)
      .then(setFeed)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    api.saved().then(setSaved).catch(() => {});
  }, []);

  const savedIds = new Set(saved.map((s) => s.id));
  const pool = tab === 'latest' ? (feed?.entries ?? []) : saved;

  const tagCounts = useMemo(() => {
    const c = new Map<string, number>();
    pool.forEach((e) => e.tags.forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
    const pTag = PLATFORM_TAG[platform];
    return [...c.entries()]
      .sort((a, b) => (a[0] === pTag ? -1 : b[0] === pTag ? 1 : b[1] - a[1]))
      .map(([t, n]): MultiOption => ({ value: t, label: t, count: n }));
  }, [pool, platform]);

  const trending = useMemo(() => {
    const recent = (feed?.entries ?? []).filter((e) => e.date && Date.now() - new Date(e.date).getTime() < WEEK);
    const c = new Map<string, number>();
    recent.forEach((e) => e.tags.forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
    return { total: recent.length, tags: [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5) };
  }, [feed]);

  const sourceOptions: MultiOption[] = [...new Set(pool.map((e) => e.source))].sort().map((s) => ({ value: s, label: s, count: pool.filter((e) => e.source === s).length }));
  const q = query.trim().toLowerCase();
  const visible = pool.filter(
    (e) =>
      (tags.length === 0 || e.tags.some((t) => tags.includes(t))) &&
      (sources.length === 0 || sources.includes(e.source)) &&
      (!q || `${e.title} ${e.summary ?? ''} ${e.source}`.toLowerCase().includes(q)),
  );

  const toggleSave = async (e: DiscoverEntry) => {
    if (savedIds.has(e.id)) {
      await api.unsave(e.id);
      setSaved((s) => s.filter((x) => x.id !== e.id));
      toast('Removed from saved');
    } else {
      const entry = await api.save(e);
      setSaved((s) => [entry, ...s]);
      toast('Saved to your picks');
    }
  };

  return (
    <div className="flex flex-col">
      <Toolbar
        search={{ value: query, onChange: setQuery, placeholder: 'Search articles…', count: countLabel(visible.length, 'article') }}
        below={
          tags.length > 0 || sources.length > 0 ? (
            <>
              <SelectedChips options={tagCounts} selected={tags} onChange={setTags} />
              <SelectedChips options={sourceOptions} selected={sources} onChange={setSources} />
              <button className="ml-1 text-[12.5px] font-medium text-muted hover:text-ink" onClick={() => { setTags([]); setSources([]); }}>
                Clear all
              </button>
            </>
          ) : null
        }
      >
        <div className="seg-group" role="tablist">
          {(['latest', 'saved'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className="seg"
              data-active={tab === t}
              onClick={() => {
                setTab(t);
                setTags([]);
                setSources([]);
              }}
            >
              {t === 'latest' ? 'Latest' : 'Saved'}
              {t === 'saved' && <span className="seg-count">{saved.length}</span>}
            </button>
          ))}
        </div>
        <MultiSelect label="Topic" options={tagCounts} selected={tags} onChange={setTags} placeholder="Search topics…" align="right" />
        <MultiSelect label="Source" options={sourceOptions} selected={sources} onChange={setSources} placeholder="Search sources…" align="right" />
        {tab === 'latest' && (
          <button className="btn h-9" onClick={() => load(true)} disabled={loading} title={feed ? `Updated ${ago(feed.fetchedAt)}` : undefined}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        )}
        <button className="btn btn-primary h-9" onClick={() => setAdding(true)}>
          <Plus size={14} /> Add a trend
        </button>
      </Toolbar>

      <div className="flex flex-col gap-5 p-6">
      {trending.tags.length > 0 && (
        <section className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3">
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            <TrendingUp size={16} className="text-[#fb7185]" /> This week in design
          </span>
          <span className="text-[12px] text-muted">{trending.total} new posts</span>
          <div className="flex flex-wrap gap-3">
            {trending.tags.map(([t, n]) => (
              <button key={t} onClick={() => { setTab('latest'); setTags([t]); }} className="flex items-baseline gap-1.5 text-[13px] hover:underline">
                <span className="font-medium">{t}</span>
                <span className="font-mono text-[11px] text-muted">{n}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {feed && feed.errors.length > 0 && tab === 'latest' && (
        <div className="text-[12px] text-[#f0c35a]">
          Could not reach: {feed.errors.map((e) => `${e.source} (${e.message})`).join(', ')} · Updated {ago(feed.fetchedAt)}
        </div>
      )}

      {error && <div className="text-[13px] text-[#f97066]">Could not load feeds: {error}</div>}
      {!feed && loading && <div className="text-[13px] text-muted">Fetching the latest from design blogs…</div>}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
        {visible.map((e) => (
          <EntryCard key={e.id} entry={e} saved={savedIds.has(e.id)} onToggleSave={() => toggleSave(e)} onTag={(t) => setTags([t])} />
        ))}
      </div>
      {visible.length === 0 && (feed || tab === 'saved') && (
        <div className="rounded-xl border border-dashed border-line p-10 text-center text-[13px] text-muted">
          {tab === 'saved' ? 'Nothing saved yet. Bookmark articles from Latest, or add a trend by hand.' : 'No articles match these filters.'}
        </div>
      )}

      {adding && (
        <AddTrend
          onClose={() => setAdding(false)}
          onAdd={async (e) => {
            const entry = await api.save({ ...e, manual: true, source: 'My picks' });
            setSaved((s) => [entry, ...s.filter((x) => x.id !== entry.id)]);
            setAdding(false);
            setTab('saved');
            toast('Trend added to Saved');
          }}
        />
      )}
      </div>
    </div>
  );
}

function EntryCard({ entry: e, saved, onToggleSave, onTag }: { entry: DiscoverEntry; saved: boolean; onToggleSave: () => void; onTag: (t: string) => void }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <a href={e.link} target="_blank" rel="noreferrer" className="block aspect-[16/9] overflow-hidden bg-thumb">
        {e.image && imgOk ? (
          <img src={e.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImgOk(false)} className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid size-full place-items-center bg-gradient-to-br from-[#243041] to-[#3a2a3c] text-[28px] font-bold text-accent/30">
            {e.source
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)}
          </div>
        )}
      </a>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-[11.5px] text-muted">
          <span className="font-medium text-ink">{e.source}</span>
          {e.date && <span>· {ago(e.date)}</span>}
        </div>
        <a href={e.link} target="_blank" rel="noreferrer" className="text-[14px] font-semibold leading-snug hover:underline">
          {e.title}
        </a>
        {e.summary && <p className="line-clamp-3 text-[12.5px] leading-relaxed text-muted">{e.summary}</p>}
        <div className="mt-auto flex items-center gap-1.5 pt-2">
          <div className="flex min-w-0 flex-1 flex-wrap gap-1">
            {e.tags.slice(0, 3).map((t) => (
              <button key={t} onClick={() => onTag(t)} className="rounded bg-[#242a2b] px-1.5 py-0.5 text-[11px] font-medium text-muted hover:text-ink">
                {t}
              </button>
            ))}
          </div>
          <button className="icon-btn" data-active={saved} onClick={onToggleSave} title={saved ? 'Remove from saved' : 'Save'}>
            {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </button>
          <a className="icon-btn" href={e.link} target="_blank" rel="noreferrer" title="Open">
            <ExternalLink size={15} />
          </a>
        </div>
      </div>
    </article>
  );
}

function AddTrend({ onClose, onAdd }: { onClose: () => void; onAdd: (e: Partial<DiscoverEntry>) => void }) {
  const [f, setF] = useState({ title: '', link: '', summary: '', image: '', tags: '' });
  const valid = f.title.trim() && /^https?:\/\//.test(f.link.trim());
  const field = (key: keyof typeof f, label: string, placeholder: string, multiline = false) => (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] text-muted">{label}</span>
      {multiline ? (
        <textarea className="field h-auto py-2" rows={3} placeholder={placeholder} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
      ) : (
        <input className="field" placeholder={placeholder} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
      )}
    </label>
  );
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex w-full max-w-[480px] flex-col gap-4 rounded-2xl border border-line bg-canvas p-5 shadow-2xl">
        <div className="flex items-center">
          <h3 className="text-[15px] font-semibold">Add a trend</h3>
          <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {field('title', 'Title', 'e.g. Liquid Glass is everywhere')}
        {field('link', 'Link', 'https://…')}
        {field('summary', 'Why it matters (optional)', 'What you noticed and where you saw it', true)}
        {field('image', 'Image URL (optional)', 'https://…/cover.png')}
        {field('tags', 'Tags (optional, comma separated)', 'iOS, Motion')}
        <div className="flex justify-end gap-2">
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary disabled:opacity-40"
            disabled={!valid}
            onClick={() =>
              onAdd({
                title: f.title.trim(),
                link: f.link.trim(),
                summary: f.summary.trim() || undefined,
                image: f.image.trim() || undefined,
                tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
              })
            }
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
