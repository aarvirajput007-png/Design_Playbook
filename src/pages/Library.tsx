import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Category, LibraryItem } from '../types';
import { api } from '../lib/api';
import { PlatformSelect, usePlatform } from '../lib/platform';
import { useToast } from '../lib/toast';
import { VariationCard } from '../components/VariationCard';
import { MultiSelect, SelectedChips, type MultiOption } from '../components/MultiSelect';
import { Toolbar, countLabel } from '../components/Toolbar';
import { Preview } from '../components/Preview';

export const INDUSTRY_LABEL: Record<string, string> = {
  'news-media': 'News & media',
};

export const USE_CASE_LABEL: Record<string, string> = {
  signup: 'Sign up',
  login: 'Log in',
  checkout: 'Checkout',
  onboarding: 'Onboarding',
  settings: 'Settings',
  'empty-state': 'Empty state',
  dashboard: 'Dashboard',
  profile: 'Profile',
  search: 'Search',
  filters: 'Filters',
  notifications: 'Notifications',
  feedback: 'Feedback',
  destructive: 'Destructive',
  share: 'Share',
  navigation: 'Navigation',
  security: 'Security',
  reports: 'Reports',
  admin: 'Admin',
  marketing: 'Marketing',
  collaboration: 'Collaboration',
  editing: 'Editing',
  layout: 'Layout',
  media: 'Media',
  communication: 'Communication',
  social: 'Social',
  files: 'Files & data',
  devices: 'Devices',
  time: 'Time',
  maps: 'Maps & travel',
  weather: 'Weather',
};

/** Mobbin's UI element groups, in their order. */
const GROUPS: { id: Category; label: string; blurb: string }[] = [
  { id: 'ai', label: 'AI', blurb: 'Patterns for prompting, streaming, citing and acting with AI.' },
  { id: 'controls', label: 'Control', blurb: 'Things people tap, type into or adjust.' },
  { id: 'views', label: 'View', blurb: 'How content and navigation are laid out and shown.' },
  { id: 'overlays', label: 'Overlay', blurb: 'Surfaces that appear above the page for a moment.' },
  { id: 'imagery', label: 'Imagery', blurb: 'People, brands and photography.' },
];

export function Library() {
  const { platform } = usePlatform();
  const toast = useToast();
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [error, setError] = useState('');
  const [useCases, setUseCases] = useState<string[]>([]);
  const [elements, setElements] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('q') ?? '');

  useEffect(() => {
    api
      .library()
      .then(setItems)
      .catch((e) => setError(String(e)));
  }, []);

  const useCaseOptions = useMemo<MultiOption[]>(() => {
    const counts = new Map<string, number>();
    for (const it of items ?? []) it.useCases.forEach((u) => counts.set(u, (counts.get(u) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([u, n]) => ({ value: u, label: USE_CASE_LABEL[u] ?? u, count: n }));
  }, [items]);
  const industryOptions = useMemo<MultiOption[]>(() => {
    const counts = new Map<string, number>();
    for (const it of items ?? []) (it.industries ?? []).forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([x, n]) => ({ value: x, label: INDUSTRY_LABEL[x] ?? x, count: n }));
  }, [items]);
  // every element, A–Z inside its group, like Mobbin's UI Elements menu
  const elementOptions = useMemo<MultiOption[]>(
    () =>
      GROUPS.flatMap((g) =>
        (items ?? [])
          .filter((it) => it.category === g.id)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((it) => ({ value: it.id, label: it.name, group: g.label, count: platform === 'all' ? it.variations.length : it.variations.filter((v) => v.platform === platform).length })),
      ),
    [items, platform],
  );
  const elementPreview = (id: string) => {
    const it = items?.find((i) => i.id === id);
    const best = it?.variations.find((v) => platform === 'all' || v.platform === platform);
    if (!it) return null;
    return (
      <div className="flex flex-col">
        <div className="pointer-events-none bg-thumb">{best && <Preview variation={best} eye={false} grid={0} height={210} />}</div>
        <div className="flex flex-col gap-1 p-4">
          <span className="text-[14px] font-semibold">{it.name}</span>
          <span className="text-[13px] leading-relaxed text-muted">{it.description}</span>
        </div>
      </div>
    );
  };

  const q = query.trim().toLowerCase();
  const visibleItems = (items ?? []).filter((it) => it.category !== 'kits').filter(
    (it) =>
      (elements.length === 0 || elements.includes(it.id)) &&
      (useCases.length === 0 || it.useCases.some((u) => useCases.includes(u))) &&
      (industries.length === 0 || (it.industries ?? []).some((x) => industries.includes(x))) &&
      (!q ||
        [it.name, it.description ?? '', ...it.useCases, ...(it.industries ?? []), ...it.variations.filter((v) => platform === 'all' || v.platform === platform).map((v) => v.label)]
          .join(' ')
          .toLowerCase()
          .includes(q)),
  );

  const save = async (next: LibraryItem) => {
    const prev = items;
    setItems((list) => list?.map((i) => (i.id === next.id ? next : i)) ?? null);
    try {
      await api.saveItem(next);
    } catch (e) {
      setItems(prev);
      toast(`Save failed: ${e}`);
    }
  };

  if (error) return <div className="p-8 text-[13px] text-[#f97066]">Could not load the library ({error}). Is the API running? Try `npm run dev`.</div>;
  if (!items) return <div className="p-8 text-[13px] text-muted">Loading library…</div>;

  const filtered = useCases.length > 0 || elements.length > 0 || industries.length > 0 || q !== '';

  return (
    <div className="flex flex-col">
      <Toolbar
        search={{ value: query, onChange: setQuery, placeholder: 'Search components, tokens…', count: countLabel(visibleItems.length, 'component') }}
        below={
          filtered && (elements.length > 0 || useCases.length > 0 || industries.length > 0) ? (
            <>
              <SelectedChips options={elementOptions} selected={elements} onChange={setElements} />
              <SelectedChips options={useCaseOptions} selected={useCases} onChange={setUseCases} />
              <SelectedChips options={industryOptions} selected={industries} onChange={setIndustries} />
              <button className="ml-1 text-[12.5px] font-medium text-muted hover:text-ink" onClick={() => { setElements([]); setUseCases([]); setIndustries([]); }}>
                Clear all
              </button>
            </>
          ) : null
        }
      >
        <PlatformSelect />
        <MultiSelect label="UI elements" options={elementOptions} selected={elements} onChange={setElements} placeholder="Search UI elements…" align="right" width={300} preview={elementPreview} />
        <MultiSelect label="Use case" options={useCaseOptions} selected={useCases} onChange={setUseCases} placeholder="Search use cases…" align="right" />
        {industryOptions.length > 0 && <MultiSelect label="Industry" options={industryOptions} selected={industries} onChange={setIndustries} placeholder="Search industries…" align="right" />}
      </Toolbar>

      <div className="flex flex-col gap-5 p-6">
      {visibleItems.length > 0 ? (
        <div className="flex flex-col gap-14 pb-10">{GROUPS.map((g) => {
          const group = visibleItems.filter((it) => it.category === g.id).sort((a, b) => a.name.localeCompare(b.name));
          if (!group.length) return null;
          return (
            <section key={g.id} className="flex flex-col gap-3">
              <div className="flex items-baseline gap-3 border-b border-line pb-3">
                <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{g.label}</h2>
                <span className="text-[13px] tabular-nums text-muted">{group.length}</span>
                <span className="ml-auto hidden text-[13px] text-muted md:block">{g.blurb}</span>
              </div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-x-6 gap-y-8 pt-2">
                {group.map((it) => (
                  <VariationCard key={it.id} item={it} platform={platform} onChange={save} />
                ))}
              </div>
            </section>
          );
        })}</div>
      ) : (
        <div className="rounded-xl border border-dashed border-line p-10 text-center text-[13px] text-muted">Nothing matches these filters yet.</div>
      )}
      </div>
    </div>
  );
}
