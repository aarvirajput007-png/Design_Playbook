import { createContext, useEffect, useState, type ReactNode } from 'react';
import { BookOpen, Brush, Calculator, Compass, LayoutGrid, Palette, PanelLeftClose, PanelLeftOpen, Rocket, Shapes } from 'lucide-react';
import { PLATFORMS, usePlatform } from '../lib/platform';
import type { Page } from '../lib/route';
import { FormMark } from './FormLogo';

const NAV: { id: Page; label: string; icon: typeof LayoutGrid; kicker: string; headline: string; sub: string }[] = [
  { id: 'library', label: 'Library', icon: LayoutGrid, kicker: 'Curated component library', headline: 'Build smarter interfaces.', sub: 'Production-ready patterns with the spacing, states and logic behind each one.' },
  { id: 'kits', label: 'Kits', icon: Rocket, kicker: 'Start from zero', headline: 'The first screens, solved.', sub: 'Complete flows — sign-in, onboarding, checkout — in order, ready to paste and adapt.' },
  { id: 'icons', label: 'Icons', icon: Shapes, kicker: 'One consistent family', headline: 'Every glyph, every platform.', sub: 'Lucide icons tuned for web, iOS and Android — outline, tinted, solid and sketch.' },
  { id: 'illustrations', label: 'Illustrations', icon: Brush, kicker: 'Your design shelf', headline: 'Art for the in-between.', sub: 'Saved references and reels, plus the recolourable Form collection.' },
  { id: 'styles', label: 'Styles', icon: Palette, kicker: 'Complete visual systems', headline: 'Styles that belong together.', sub: 'Type, colour, shape and components from one family — shown as full pages.' },
  { id: 'calculator', label: 'Calculator', icon: Calculator, kicker: 'Frames, grids, spacing', headline: 'Numbers that line up.', sub: 'Layout maths that lands on the pixel, with the working shown.' },
  { id: 'guidelines', label: 'Guidelines', icon: BookOpen, kicker: 'Foundations and patterns', headline: 'Defaults, with reasons.', sub: 'Every rule comes with the why behind it — and the case where it stops applying.' },
  { id: 'discover', label: 'Discover', icon: Compass, kicker: 'Trends and industry news', headline: 'What design is talking about.', sub: 'Fresh reads pulled from the sources worth following.' },
];

export interface PageStat {
  value: string;
  label: string;
}

/** The Toolbar reports its live result count here; the page header shows it as the big stat. */
export const PageStatContext = createContext<(s: PageStat | null) => void>(() => {});

export function AppShell({ page, onNavigate, children }: { page: Page; onNavigate: (p: Page) => void; children: ReactNode }) {
  const { platform, setPlatform } = usePlatform();
  const [stat, setStat] = useState<PageStat | null>(null);
  const [slim, setSlim] = useState(() => {
    try {
      return localStorage.getItem('ui:sidebar') === 'slim';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('ui:sidebar', slim ? 'slim' : 'wide');
    } catch {
      /* private window */
    }
  }, [slim]);
  const current = NAV.find((n) => n.id === page)!;

  return (
    <div className="app-chrome flex h-full">
      <aside className={`flex shrink-0 flex-col border-r border-line bg-panel transition-[width] duration-150 ${slim ? 'w-[64px] p-2.5' : 'w-[208px] p-3 max-lg:w-[184px]'}`}>
        <div className={`flex items-center gap-2.5 pb-4 pt-2.5 ${slim ? 'flex-col px-0' : 'px-2'}`}>
          <span className="text-accent" title="form. — your personal design shelf">
            <FormMark size={26} />
          </span>
          {!slim && <span className="font-display text-[20px] font-medium leading-none tracking-[-0.03em]">form.</span>}
          <button
            className={`icon-btn shrink-0 ${slim ? '' : 'ml-auto'}`}
            onClick={() => setSlim(!slim)}
            title={slim ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={slim ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {slim ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>
        {!slim && <span className="label-caps px-3 pb-2.5">Library</span>}
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => (
            <button key={n.id} className={`nav-item ${slim ? 'justify-center !px-0' : ''}`} data-active={page === n.id} onClick={() => onNavigate(n.id)} title={slim ? n.label : undefined}>
              <n.icon size={18} strokeWidth={1.6} className="shrink-0" />
              {!slim && n.label}
            </button>
          ))}
        </nav>
        {!slim && (
          <div className="mt-auto border-t border-line p-3 text-[11.5px] leading-relaxed text-muted">
            Edits save to <code className="font-mono">data/*.json</code> in this project.
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex items-end justify-between gap-8 px-8 pb-6 pt-7 max-lg:px-6">
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">{current.kicker}</span>
              <h1 className="mt-2.5 font-display text-[clamp(30px,3.4vw,44px)] font-medium leading-[1.05] tracking-[-0.04em]">{current.headline}</h1>
              <p className="mt-2.5 max-w-[560px] text-[14px] leading-relaxed text-muted">{current.sub}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-4">
              <div className="seg-group" role="tablist" aria-label="Platform">
                {PLATFORMS.map((p) => (
                  <button key={p.id} role="tab" aria-selected={platform === p.id} data-active={platform === p.id} onClick={() => setPlatform(p.id)} className="seg px-4">
                    {p.label}
                  </button>
                ))}
              </div>
              {stat && (
                <div className="flex items-center gap-3 max-md:hidden">
                  <span className="font-display text-[42px] font-medium leading-none tracking-[-0.02em] text-accent tabular-nums">{stat.value}</span>
                  <span className="max-w-[128px] text-[10px] font-medium uppercase leading-[1.5] tracking-[0.13em] text-muted">{stat.label}</span>
                </div>
              )}
            </div>
          </div>
          <PageStatContext.Provider value={setStat}>{children}</PageStatContext.Provider>
        </main>
      </div>
    </div>
  );
}
