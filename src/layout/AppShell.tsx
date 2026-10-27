import type { ReactNode } from 'react';
import { BookOpen, Brush, Calculator, Compass, LayoutGrid, Palette, Shapes } from 'lucide-react';
import { PLATFORMS, usePlatform } from '../lib/platform';
import type { Page } from '../lib/route';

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
    <div className="flex h-full">
      <aside className="flex w-[232px] shrink-0 flex-col border-r border-line bg-white">
        <div className="flex h-14 items-center gap-2.5 border-b border-line px-5">
          <div className="grid size-7 place-items-center rounded-lg bg-ink text-[13px] font-bold text-white">P</div>
          <div className="text-[14px] font-semibold">Design Playbook</div>
        </div>
        <nav className="flex flex-col gap-0.5 p-3">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => onNavigate(n.id)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-[13.5px] font-medium ${
                page === n.id ? 'bg-[#efeeea] text-ink' : 'text-muted hover:bg-[#f5f4f1] hover:text-ink'
              }`}
            >
              <n.icon size={17} strokeWidth={1.8} />
              {n.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto border-t border-line p-4 text-[11.5px] leading-relaxed text-muted">
          Edits save to <code className="font-mono">data/*.json</code> in this project.
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-white/80 px-6 backdrop-blur">
          <div>
            <div className="text-[15px] font-semibold leading-tight">{current.label}</div>
            <div className="text-[12px] text-muted">{current.hint}</div>
          </div>
          <div className="ml-auto flex rounded-lg border border-line bg-[#f3f2ef] p-0.5" role="tablist" aria-label="Platform">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={platform === p.id}
                onClick={() => setPlatform(p.id)}
                className={`h-7 rounded-md px-4 text-[12.5px] font-medium ${
                  platform === p.id ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
