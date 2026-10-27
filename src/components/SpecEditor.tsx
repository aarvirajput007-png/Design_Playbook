import { useState } from 'react';
import { Plus, Trash, X } from 'lucide-react';
import type { SpecValue, Variation } from '../types';
import { Preview } from './Preview';

const isColor = (v: SpecValue) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

function parseNew(raw: string): SpecValue {
  if (raw === 'true' || raw === 'false') return raw === 'true';
  if (raw !== '' && !Number.isNaN(+raw)) return +raw;
  return raw;
}

export function SpecEditor({
  variation,
  onClose,
  onSave,
  onSaveAsNew,
  onDelete,
}: {
  variation: Variation;
  onClose: () => void;
  onSave: (v: Variation) => void;
  onSaveAsNew: (v: Variation) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<Variation>(() => structuredClone(variation));
  const [newKey, setNewKey] = useState('');
  const [newVal, setNewVal] = useState('');

  const set = (key: string, value: SpecValue) => setDraft((d) => ({ ...d, spec: { ...d.spec, [key]: value } }));
  const remove = (key: string) =>
    setDraft((d) => {
      const spec = { ...d.spec };
      delete spec[key];
      return { ...d, spec };
    });

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex max-h-full w-full max-w-[1080px] flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-2xl">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-5">
          <div className="text-[15px] font-semibold">Edit variation</div>
          <span className="rounded-md bg-[#242a2b] px-2 py-0.5 font-mono text-[11px] text-muted">{draft.id}</span>
          <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_400px]">
          <div className="preview-stage overflow-auto">
            <Preview variation={draft} eye={false} grid={0} height={420} />
          </div>

          <div className="flex min-h-0 flex-col border-l border-line">
            <div className="flex flex-col gap-4 overflow-y-auto p-5">
              <label className="flex flex-col gap-1.5">
                <span className="label-caps">Label</span>
                <input className="field" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="label-caps">Why it works / source</span>
                <textarea
                  className="field h-auto py-2"
                  rows={3}
                  value={draft.notes ?? ''}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                />
              </label>

              <div className="label-caps pt-2">Tokens</div>
              <div className="grid grid-cols-[110px_1fr_28px] items-center gap-x-2 gap-y-2">
                {Object.entries(draft.spec).map(([k, v]) => (
                  <Row key={k} k={k} v={v} onChange={(nv) => set(k, nv)} onRemove={() => remove(k)} />
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-dashed border-line p-2">
                <input className="field h-8 w-[110px] font-mono text-[12px]" placeholder="token" value={newKey} onChange={(e) => setNewKey(e.target.value)} />
                <input className="field h-8 flex-1 text-[12px]" placeholder="value" value={newVal} onChange={(e) => setNewVal(e.target.value)} />
                <button
                  className="icon-btn"
                  aria-label="Add token"
                  disabled={!newKey.trim()}
                  onClick={() => {
                    set(newKey.trim(), parseNew(newVal));
                    setNewKey('');
                    setNewVal('');
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="mt-auto flex shrink-0 items-center gap-2 border-t border-line p-4">
              <button className="btn text-[#f97066]" onClick={onDelete}>
                <Trash size={14} /> Delete
              </button>
              <button className="btn ml-auto" onClick={() => onSaveAsNew(draft)}>
                Save as new
              </button>
              <button className="btn btn-primary" onClick={() => onSave(draft)}>
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, onChange, onRemove }: { k: string; v: SpecValue; onChange: (v: SpecValue) => void; onRemove: () => void }) {
  return (
    <>
      <span className="truncate font-mono text-[12px] text-muted" title={k}>
        {k}
      </span>
      {typeof v === 'boolean' ? (
        <label className="flex h-8 items-center gap-2 text-[13px]">
          <input type="checkbox" checked={v} onChange={(e) => onChange(e.target.checked)} />
          {v ? 'true' : 'false'}
        </label>
      ) : typeof v === 'number' ? (
        <input className="field h-8 text-[13px]" type="number" step="any" value={v} onChange={(e) => onChange(e.target.value === '' ? 0 : +e.target.value)} />
      ) : isColor(v) ? (
        <div className="flex items-center gap-2">
          <input type="color" className="h-8 w-9 cursor-pointer rounded border border-line" value={v} onChange={(e) => onChange(e.target.value)} />
          <input className="field h-8 font-mono text-[12px]" value={v} onChange={(e) => onChange(e.target.value)} />
        </div>
      ) : (
        <input className="field h-8 text-[13px]" value={v} onChange={(e) => onChange(e.target.value)} />
      )}
      <button className="icon-btn size-7" onClick={onRemove} aria-label={`Remove ${k}`}>
        <X size={14} />
      </button>
    </>
  );
}
