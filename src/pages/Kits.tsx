import { useEffect, useMemo, useState } from 'react';
import type { LibraryItem } from '../types';
import { api } from '../lib/api';
import { PlatformSelect, usePlatform } from '../lib/platform';
import { useToast } from '../lib/toast';
import { Toolbar, countLabel } from '../components/Toolbar';
import { VariationCard } from '../components/VariationCard';

/**
 * Kits: complete flows for starting a product from zero. Each kit is one library item
 * whose variations are the flow's screens, in order, per platform — so the preview,
 * Figma copy, specs and logic machinery all apply unchanged.
 */
export function Kits() {
  const { platform } = usePlatform();
  const toast = useToast();
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.library().then(setItems).catch((e) => setError(String(e)));
  }, []);

  const q = query.trim().toLowerCase();
  const kits = useMemo(
    () =>
      (items ?? [])
        .filter((it) => it.category === 'kits')
        .filter(
          (it) =>
            !q ||
            [it.name, it.description ?? '', ...it.variations.filter((v) => platform === 'all' || v.platform === platform).map((v) => v.label)].join(' ').toLowerCase().includes(q),
        ),
    [items, q, platform],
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

  if (error) return <div className="p-8 text-[13px] text-[#f97066]">Could not load the kits ({error}). Is the API running? Try `npm run dev`.</div>;

  return (
    <div className="flex flex-col">
      <Toolbar search={{ value: query, onChange: setQuery, placeholder: 'Search kits and screens…', count: countLabel(kits.length, 'kit') }}>
        <PlatformSelect />
      </Toolbar>
      <div className="p-6">
        {items && kits.length === 0 && <p className="text-[13px] text-muted">{q ? `Nothing matches “${query}”.` : 'The first kits are being assembled.'}</p>}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(380px,1fr))] gap-6">
          {kits.map((it) => (
            <VariationCard key={it.id} item={it} platform={platform} onChange={save} flow />
          ))}
        </div>
      </div>
    </div>
  );
}
