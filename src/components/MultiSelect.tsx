import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface MultiOption {
  value: string;
  label: string;
  count?: number;
  /** Section heading; consecutive options with the same group are listed under it. */
  group?: string;
}

/** Row height × visible rows sets the list height; anything beyond scrolls. */
const ROW = 34;
const VISIBLE_ROWS = 6;

/** Dropdown with a search box and a checkbox list. An empty selection means "everything". */
export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  placeholder = 'Search…',
  searchable = options.length > VISIBLE_ROWS,
  align = 'left',
  width = 280,
  preview,
}: {
  label: string;
  options: MultiOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
  /** Which edge of the trigger the panel lines up with; use 'right' near the right side of the page. */
  align?: 'left' | 'right';
  /** Panel width in px. */
  width?: number;
  /** Rendered beside the list for the hovered option (Mobbin-style element preview). */
  preview?: (value: string) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setHovered(null);
      return;
    }
    input.current?.focus();
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const q = query.trim().toLowerCase();
  const shown = options.filter((o) => !q || o.label.toLowerCase().includes(q));
  const toggle = (v: string) => onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  const summary = selected.length === 0 ? 'All' : selected.length === 1 ? options.find((o) => o.value === selected[0])?.label : `${selected.length} selected`;

  return (
    <div ref={root} className="relative">
      <button
        className="field inline-flex h-9 w-auto items-center gap-2 pr-2.5"
        data-active={open}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="text-muted">{label}</span>
        <span className="font-medium text-ink">{summary}</span>
        <ChevronDown size={14} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} top-[calc(100%+6px)] z-30 flex gap-2 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-lg" style={{ width }}>
          {searchable && (
            <div className="relative border-b border-line p-2">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input ref={input} className="field h-8 pl-8" placeholder={placeholder} value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          )}
          <ul role="listbox" aria-multiselectable className="overflow-y-auto p-1" style={{ maxHeight: ROW * VISIBLE_ROWS + 8 }}>
            {shown.map((o, i) => {
              const on = selected.includes(o.value);
              const heading = o.group && o.group !== shown[i - 1]?.group ? o.group : null;
              return (
                <Fragment key={o.value}>
                {heading && <li className="label-caps px-2 pb-1 pt-3 first:pt-1.5">{heading}</li>}
                <li onMouseEnter={() => setHovered(o.value)}>
                  <button
                    role="option"
                    aria-selected={on}
                    // keep focus in the search box so people can tick and keep typing
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggle(o.value)}
                    className="flex w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] hover:bg-hover"
                    style={{ height: ROW }}
                  >
                    <span className={`grid size-4 shrink-0 place-items-center rounded border ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-input'}`}>
                      {on && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span className="truncate">{o.label}</span>
                    {o.count !== undefined && <span className="ml-auto font-mono text-[11px] tabular-nums text-muted">{o.count}</span>}
                  </button>
                </li>
                </Fragment>
              );
            })}
            {shown.length === 0 && <li className="px-2 py-3 text-center text-[12.5px] text-muted">No match for “{query}”</li>}
          </ul>
          <div className="flex items-center justify-between border-t border-line px-3 py-2 text-[12px]">
            <span className="text-muted">{selected.length ? `${selected.length} of ${options.length}` : `${options.length} total`}</span>
            <button className="font-medium text-muted hover:text-ink disabled:opacity-40" disabled={!selected.length} onClick={() => onChange([])}>
              Clear
            </button>
          </div>
        </div>
        {preview && hovered && <div className="w-[340px] shrink-0 self-start overflow-hidden rounded-xl border border-line bg-surface shadow-lg">{preview(hovered)}</div>}
        </div>
      )}
    </div>
  );
}

/** Selected values as removable chips, shown next to the dropdown. */
export function SelectedChips({ options, selected, onChange }: { options: MultiOption[]; selected: string[]; onChange: (next: string[]) => void }) {
  if (!selected.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {selected.map((v) => (
        <span key={v} className="inline-flex h-7 items-center gap-1 rounded-md bg-tab-active pl-2.5 pr-1 text-[12.5px] font-medium text-tab-active-text">
          {options.find((o) => o.value === v)?.label ?? v}
          <button className="grid size-5 place-items-center rounded hover:bg-[#3a4a3c]" onClick={() => onChange(selected.filter((x) => x !== v))} aria-label={`Remove ${v}`}>
            <X size={12} />
          </button>
        </span>
      ))}
    </div>
  );
}
