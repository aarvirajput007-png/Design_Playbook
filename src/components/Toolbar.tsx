import type { ReactNode } from 'react';
import { Search, X } from 'lucide-react';

/**
 * The bar under the page header, shared by every tab so they all read the same way:
 * search (with a live result count) on the left, page filters and actions on the right,
 * active filters as chips underneath. Every control in it is 36px tall.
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
  return (
    <div className="sticky top-0 z-20 border-b border-line bg-canvas/90 px-6 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3">
        {search ? (
          <div className="relative min-w-[240px] flex-1 basis-[280px] md:max-w-[420px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="field h-9 pl-9 pr-32" placeholder={search.placeholder} value={search.value} onChange={(e) => search.onChange(e.target.value)} />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {search.count && (
                <span className="pointer-events-none whitespace-nowrap text-[12px] tabular-nums text-muted" aria-live="polite">
                  {search.count}
                </span>
              )}
              {search.value && (
                <button className="grid size-5 place-items-center rounded text-muted hover:text-ink" onClick={() => search.onChange('')} aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex h-9 min-w-0 flex-1 items-center">{lead}</div>
        )}
        {children && <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      {below && <div className="mt-3 flex flex-wrap items-center gap-1.5">{below}</div>}
    </div>
  );
}

/** "N things" with a correct singular. */
export const countLabel = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
