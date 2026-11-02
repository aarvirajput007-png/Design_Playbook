import { useEffect, useState, type ClipboardEvent } from 'react';
import { ArrowUpRight, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import type { PatternRef, Platform, Variation } from '../types';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';

/* ---------- references (cached, shared across dialogs) ---------- */

let cache: Record<string, PatternRef[]> | null = null;
let pending: Promise<Record<string, PatternRef[]>> | null = null;
const listeners = new Set<(d: Record<string, PatternRef[]>) => void>();

function useRefs(): [Record<string, PatternRef[]>, (d: Record<string, PatternRef[]>) => void] {
  const [data, setData] = useState(cache ?? {});
  useEffect(() => {
    listeners.add(setData);
    pending ??= api
      .refs()
      .catch(() => ({}))
      .finally(() => (pending = null));
    pending.then((d) => {
      cache = d;
      setData(d);
    });
    return () => void listeners.delete(setData);
  }, []);
  const publish = (d: Record<string, PatternRef[]>) => {
    cache = d;
    listeners.forEach((l) => l(d));
  };
  return [data, publish];
}

const SOURCE_LABEL: Record<PatternRef['source'], string> = {
  guideline: 'Official guidelines',
  product: 'Live product',
  user: 'Your capture',
};
const PLATFORM_LABEL: Record<Platform, string> = { ios: 'iOS', android: 'Android', web: 'Web' };

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

/** "Seen in": how real products and design systems handle this pattern, with a screenshot and a link. */
export function SeenIn({ componentId, variation }: { componentId: string; variation: Variation }) {
  const [all, publish] = useRefs();
  const [adding, setAdding] = useState(false);
  const toast = useToast();
  const list = (all[componentId] ?? [])
    .map((r, index) => ({ r, index }))
    .filter(({ r }) => (r.platform === 'all' || r.platform === variation.platform) && (!r.variationId || r.variationId === variation.id));
  const elsewhere = (all[componentId] ?? [])
    .map((r, index) => ({ r, index }))
    .filter(({ r }) => r.platform !== 'all' && r.platform !== variation.platform && !r.variationId);
  // nothing for this platform: show the other platforms' references rather than a dead end
  const shown = list.length ? list : elsewhere;

  const remove = async (index: number) => {
    try {
      await api.removeRef(componentId, index);
      const next = { ...all, [componentId]: (all[componentId] ?? []).filter((_, i) => i !== index) };
      publish(next);
      toast('Reference removed');
    } catch (e) {
      toast(`Could not remove: ${e}`);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="label-caps">Seen in</span>
        <span className="text-[11.5px] text-muted">· {PLATFORM_LABEL[variation.platform]}</span>
        <button className="ml-auto inline-flex items-center gap-1 text-[12px] font-medium text-muted hover:text-ink" onClick={() => setAdding((a) => !a)}>
          {adding ? <X size={13} /> : <Plus size={13} />} {adding ? 'Cancel' : 'Add reference'}
        </button>
      </div>

      {adding && (
        <AddRef
          componentId={componentId}
          variation={variation}
          onAdded={(ref) => {
            publish({ ...all, [componentId]: [...(all[componentId] ?? []), ref] });
            setAdding(false);
            toast(`Added ${ref.brand}`);
          }}
        />
      )}

      {!list.length && elsewhere.length > 0 && (
        <p className="text-[12px] leading-relaxed text-muted">No {PLATFORM_LABEL[variation.platform]} reference verified yet. The same pattern on other platforms:</p>
      )}
      {shown.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {shown.map(({ r, index }) => (
            <div key={`${r.url}-${index}`} className="group/ref relative overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-[#4a5a4c]">
              <a href={r.url} target="_blank" rel="noreferrer noopener" className="flex flex-col">
                {r.image && (
                  <span className="block aspect-[16/9] overflow-hidden border-b border-line bg-[#0f1212]">
                    <img src={r.image} alt={`${r.brand}: ${r.title}`} loading="lazy" className="size-full object-cover object-top" />
                  </span>
                )}
                <span className="flex items-start gap-2.5 px-3.5 py-3">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-ink">{r.brand}</span>
                      <span className="rounded bg-[#242a2b] px-1.5 py-px text-[10px] font-medium uppercase tracking-[0.06em] text-muted">{SOURCE_LABEL[r.source]}</span>
                      {!list.length && r.platform !== 'all' && (
                        <span className="rounded bg-[#2b372d] px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.06em] text-[#c5d5bd]">{PLATFORM_LABEL[r.platform]}</span>
                      )}
                    </span>
                    <span className="truncate text-[12.5px] text-ink/85">{r.title}</span>
                    <span className="text-[11.5px] text-muted">
                      {host(r.url)} · {r.source === 'user' ? 'added' : 'checked'} {r.checked}
                    </span>
                  </span>
                  <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-muted group-hover/ref:text-ink" />
                </span>
              </a>
              {r.source === 'user' && (
                <button
                  className="absolute right-2 top-2 hidden size-7 place-items-center rounded-md bg-black/60 text-white hover:bg-black/80 group-hover/ref:grid"
                  aria-label={`Remove ${r.brand} reference`}
                  onClick={() => remove(index)}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        !adding && (
          <p className="rounded-xl border border-dashed border-line px-4 py-3.5 text-[12.5px] leading-relaxed text-muted">
            No verified reference for this pattern yet — the major design systems don't document it. Add a capture from a product you've seen it in.
          </p>
        )
      )}
    </div>
  );
}

function AddRef({ componentId, variation, onAdded }: { componentId: string; variation: Variation; onAdded: (r: PatternRef) => void }) {
  const [brand, setBrand] = useState('');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [only, setOnly] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const readFile = (f: File | null | undefined) => {
    if (!f || !/^image\/(png|jpe?g|webp)$/.test(f.type)) return;
    const r = new FileReader();
    r.onload = () => setImage(String(r.result));
    r.readAsDataURL(f);
  };
  const onPaste = (e: ClipboardEvent) => {
    const f = [...e.clipboardData.files].find((x) => x.type.startsWith('image/'));
    if (f) {
      e.preventDefault();
      readFile(f);
    }
  };

  const submit = async () => {
    setError('');
    setBusy(true);
    try {
      const ref = await api.addRef(componentId, {
        brand,
        url,
        title,
        platform: variation.platform,
        ...(only ? { variationId: variation.id } : {}),
        ...(image ? { image } : {}),
      });
      onAdded(ref);
    } catch (e) {
      setError(String(e).includes('404') ? 'Adding references needs the local app (npm run dev).' : String(e).replace(/^Error: \d+ /, ''));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-3.5" onPaste={onPaste}>
      <div className="grid grid-cols-2 gap-2">
        <input className="field h-9 text-[13px]" placeholder="Brand (e.g. Linear)" value={brand} onChange={(e) => setBrand(e.target.value)} />
        <input className="field h-9 text-[13px]" placeholder="What it shows" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <input className="field h-9 text-[13px]" placeholder="Link to the page or screen" value={url} onChange={(e) => setUrl(e.target.value)} />
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line py-3 text-[12.5px] text-muted hover:text-ink">
        {image ? (
          <img src={image} alt="Screenshot to attach" className="max-h-28 rounded-md" />
        ) : (
          <>
            <ImagePlus size={15} /> Paste a screenshot (⌘V) or choose a file
          </>
        )}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />
      </label>
      <label className="flex items-center gap-2 text-[12.5px] text-muted">
        <input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Only for “{variation.label}”, not every {PLATFORM_LABEL[variation.platform]} variation
      </label>
      {error && <span className="text-[12px] text-[#f97066]">{error}</span>}
      <button className="btn btn-primary h-9 justify-center text-[13px]" disabled={busy || !brand.trim() || !url.trim()} onClick={submit}>
        {busy ? 'Saving…' : 'Add reference'}
      </button>
    </div>
  );
}
