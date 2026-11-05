import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { IconEntry } from '../types';
import { api } from '../lib/api';
import { PlatformSelect, concrete, usePlatform } from '../lib/platform';
import { IconGrid } from '../components/IconGrid';
import { MultiSelect, SelectedChips, type MultiOption } from '../components/MultiSelect';
import { Toolbar, countLabel } from '../components/Toolbar';
import { useHash } from '../lib/route';
import { Logos } from './Logos';

/** The Icons | Logos switch, shared by both views so it sits in the same place. */
export function IconViews({ logos }: { logos: boolean }) {
  return (
    <div className="seg-group" role="tablist" aria-label="Icons view">
      <button role="tab" aria-selected={!logos} data-active={!logos} className="seg" onClick={() => (window.location.hash = '/icons')}>
        Icons
      </button>
      <button role="tab" aria-selected={logos} data-active={logos} className="seg" onClick={() => (window.location.hash = '/icons/logos')}>
        Logos
      </button>
    </div>
  );
}

export function Icons() {
  // #/icons/logos is the brand-mark set; everything else is the Lucide set
  const logosView = useHash().split('/')[2]?.split('?')[0] === 'logos';
  if (logosView) return <Logos />;
  return <LucideIcons />;
}

function LucideIcons() {
  const { platform: choice } = usePlatform();
  const platform = concrete(choice);
  const [icons, setIcons] = useState<IconEntry[] | null>(null);
  const [error, setError] = useState('');
  const [set, setSet] = useState<'all' | 'essential'>('all');
  const [types, setTypes] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    api.icons().then(setIcons).catch((e) => setError(String(e)));
  }, []);

  const inSet = useMemo(() => (icons ?? []).filter((ic) => set === 'all' || ic.essential), [icons, set]);
  const typeOptions = useMemo<MultiOption[]>(() => {
    const counts = new Map<string, number>();
    for (const ic of inSet) counts.set(ic.group ?? 'Other', (counts.get(ic.group ?? 'Other') ?? 0) + 1);
    // "Other" is a catch-all, so it goes last whatever its size
    return [...counts.entries()]
      .sort((a, b) => (a[0] === 'Other' ? 1 : b[0] === 'Other' ? -1 : b[1] - a[1]))
      .map(([g, n]) => ({ value: g, label: g, count: n }));
  }, [inSet]);

  if (error) return <div className="p-8 text-[13px] text-[#f97066]">Could not load icons ({error}). Is the API running? Try `npm run dev`.</div>;
  if (!icons) return <div className="p-8 text-[13px] text-muted">Loading icons…</div>;

  const q = query.trim().toLowerCase();
  const visible = inSet.filter(
    (ic) =>
      (types.length === 0 || types.includes(ic.group ?? 'Other')) &&
      (!q || [ic.name, ic.slug ?? '', ic.sf ?? '', ic.material ?? '', ic.group ?? '', ...ic.useCases, ...(ic.tags ?? [])].join(' ').toLowerCase().includes(q)),
  );

  return (
    <div className="flex flex-col">
      <Toolbar
        search={{ value: query, onChange: setQuery, placeholder: 'Search icons…', count: countLabel(visible.length, 'icon') }}
        below={
          types.length > 0 ? (
            <>
              <SelectedChips options={typeOptions} selected={types} onChange={setTypes} />
              <button className="ml-1 text-[12.5px] font-medium text-muted hover:text-ink" onClick={() => setTypes([])}>
                Clear all
              </button>
            </>
          ) : null
        }
      >
        <PlatformSelect allowAll={false} />
        <div className="seg-group" role="tablist">
          {(
            [
              ['all', 'All', icons.length],
              ['essential', 'Essentials', icons.filter((i) => i.essential).length],
            ] as const
          ).map(([id, label, n]) => (
            <button
              key={id}
              role="tab"
              aria-selected={set === id}
              className="seg"
              data-active={set === id}
              title={id === 'essential' ? 'Hand-picked app icons with SF Symbol and Material equivalents' : 'The full Lucide set'}
              onClick={() => {
                setSet(id);
                setTypes([]);
              }}
            >
              {label}
              <span className="seg-count">{n.toLocaleString()}</span>
            </button>
          ))}
        </div>
        <MultiSelect label="Type" options={typeOptions} selected={types} onChange={setTypes} placeholder="Search types…" align="right" />
        {/* last, so the view switch sits in the same place in both views */}
        <IconViews logos={false} />
      </Toolbar>

      <div className="flex flex-col gap-5 p-6">
      <IconGrid
        icons={visible}
        platform={platform}
        picked={picked}
        pickedEntries={picked.map((n) => icons.find((i) => i.name === n)).filter((i): i is IconEntry => !!i)}
        onPick={setPicked}
      />
      </div>
    </div>
  );
}
