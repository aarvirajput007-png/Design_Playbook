import type { ReactNode } from 'react';
import { BookOpen, Brush, Calculator, Compass, LayoutGrid, Palette, Shapes } from 'lucide-react';
import { PLATFORMS, usePlatform } from '../lib/platform';
import type { Page } from '../lib/route';
import { FormMark } from './FormLogo';

const NAV: { id: Page; label: string; icon: typeof LayoutGrid; hint: string }[] = [
  { id: 'library', label: 'Library', icon: LayoutGrid, hint: 'Components and variations' },
  { id: 'icons', label: 'Icons', icon: Shapes, hint: 'One consistent Lucide family for every platform' },
  { id: 'illustrations', label: 'Illustrations', icon: Brush, hint: 'Your saved illustrations, images and reels' },
  { id: 'styles', label: 'Styles', icon: Palette, hint: 'Complete visual systems: type, colour, components' },
  { id: 'calculator', label: 'Calculator', icon: Calculator, hint: 'Frames, grids, spacing' },
  { id: 'guidelines', label: 'Guidelines', icon: BookOpen, hint: 'Foundations, patterns and principles' },
  { id: 'discover', label: 'Discover', icon: Compass, hint: 'Trends and industry news' },
];

export function AppShell({ page, onNavigate, children }: { page: Page; onNavigate: (p: Page) => void; children: ReactNode }) {
  const { platform, setPlatform } = usePlatform();
  const current = NAV.find((n) => n.id === page)!;

  return (
    <div className="app-chrome flex h-full flex-col">
      <header className="flex h-[72px] shrink-0 items-center gap-6 border-b border-line bg-header px-6">
        <div className="flex items-center gap-2.5 text-ink">
          <span className="text-accent">
            <FormMark size={26} />
          </span>
          <span className="font-display text-[22px] font-medium leading-none tracking-[-0.03em]">form.</span>
        </div>
        <span className="hidden border-l border-line pl-4 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
          Your personal design shelf
        </span>
        <div className="ml-auto flex items-center gap-3">
          <div className="seg-group" role="tablist" aria-label="Platform">
            {PLATFORMS.map((p) => (
              <button key={p.id} role="tab" aria-selected={platform === p.id} data-active={platform === p.id} onClick={() => setPlatform(p.id)} className="seg px-4">
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[208px] shrink-0 flex-col border-r border-line bg-panel p-3 max-lg:w-[184px]">
          <span className="label-caps px-3 pb-2.5 pt-4">Library</span>
          <nav className="flex flex-col gap-1">
            {NAV.map((n) => (
              <button key={n.id} className="nav-item" data-active={page === n.id} onClick={() => onNavigate(n.id)}>
                <n.icon size={18} strokeWidth={1.6} />
                {n.label}
              </button>
            ))}
          </nav>
          <div className="mt-auto border-t border-line p-3 text-[11.5px] leading-relaxed text-muted">
            Edits save to <code className="font-mono">data/*.json</code> in this project.
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex items-end justify-between gap-4 px-8 pb-5 pt-7 max-lg:px-6">
              <div>
                <span className="label-caps">{current.hint}</span>
                <h1 className="mt-1.5 font-display text-[32px] font-medium leading-10 tracking-[-0.04em]">{current.label}</h1>
              </div>
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
