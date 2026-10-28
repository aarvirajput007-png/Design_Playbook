import { useContext, useEffect, useRef, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { PageStatContext } from '../layout/AppShell';

/**
 * The bar under the page header, shared by every tab so they all read the same way:
 * one rounded container holding search (⌘K focuses it) and the page's filters, with
 * active filter chips underneath. The live result count is also reported to the page
 * header, where it shows as the big stat.
 */
export function Toolbar({
  search,
  lead,
  children,
  below,
}: {
  search?: { value: string; onChange: (v: string) => void; placeholder: string; count?: string };
  /** Replaces the search slot on pages without search (e.g. a summary). */
  lead?: ReactNode;
  /** Right-aligned controls. */
  children?: ReactNode;
  /** Shown under the bar, e.g. active filter chips. */
  below?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const setStat = useContext(PageStatContext);

  // "151 components" → value 151, label "components in this collection"
  useEffect(() => {
    const m = search?.count?.match(/^([\d,.]+)\s+(.+)$/);
    setStat(m ? { value: m[1], label: `${m[2]} in this collection` } : null);
    return () => setStat(null);
  }, [search?.count, setStat]);

  useEffect(() => {
    if (!search) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [!search]);

  return (
    <div className="sticky top-0 z-20 border-b border-line bg-canvas/90 px-6 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border border-line bg-panel py-2 pl-4 pr-2">
        {search ? (
          <div className="-my-0.5 flex min-w-[220px] flex-1 basis-[260px] items-center gap-2.5 rounded-[9px] px-2 py-0.5 transition-shadow focus-within:shadow-[0_0_0_1px_rgba(197,244,139,0.4)]">
            <Search size={15} className="shrink-0 text-muted" />
            <input
              ref={input}
              className="h-9 min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-[#75877c]"
              placeholder={search.placeholder}
              value={search.value}
              onChange={(e) => search.onChange(e.target.value)}
            />
            {search.count && (
              <span className="pointer-events-none whitespace-nowrap text-[12px] tabular-nums text-muted" aria-live="polite">
                {search.count}
              </span>
            )}
            {search.value ? (
              <button className="grid size-6 shrink-0 place-items-center rounded-md text-muted hover:bg-hover hover:text-ink" onClick={() => search.onChange('')} aria-label="Clear search">
                <X size={14} />
              </button>
            ) : (
              <kbd className="shrink-0 rounded-[5px] border border-line px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-muted">⌘ K</kbd>
            )}
          </div>
        ) : (
          <div className="flex h-9 min-w-0 flex-1 items-center">{lead}</div>
        )}
        {children && (
          <>
            <div className="h-6 w-px shrink-0 bg-line max-md:hidden" />
            <div className="flex flex-wrap items-center gap-2">{children}</div>
          </>
        )}
      </div>
      {below && <div className="mt-3 flex flex-wrap items-center gap-1.5">{below}</div>}
    </div>
  );
}

/** "N things" with a correct singular. */
export const countLabel = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
