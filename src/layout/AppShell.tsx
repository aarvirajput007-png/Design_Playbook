import { createContext, useEffect, useState, type ReactNode } from 'react';
import { BookOpen, Brush, Calculator, Droplets, PenTool, ChevronLeft, Compass, Eye, LayoutGrid, Palette, PanelLeftClose, PanelLeftOpen, Rocket, Shapes, UsersRound } from 'lucide-react';
import { useHash, type Page } from '../lib/route';
import { FormMark } from './FormLogo';

const NAV: { id: Page; label: string; icon: typeof LayoutGrid; kicker: string; headline: string; sub: string }[] = [
  { id: 'board', label: 'Board', icon: PenTool, kicker: 'Design files', headline: 'Design it here.', sub: 'A Figma-style canvas — frames, sections, components, auto layout — with the same shortcuts. Copies into Figma as real auto layout.' },
  { id: 'taste', label: 'Taste', icon: Droplets, kicker: 'Your visual language', headline: 'Read the taste, not the picture.', sub: 'Bring pins, images or videos. Measure their colour, read their type, assets and wow move, then turn the taste into a system the Board and every screen follow.' },
  { id: 'studio', label: 'Studio', icon: UsersRound, kicker: 'Six specialists, one brief', headline: 'From requirement to approach.', sub: 'Bring a PRD or a hallway conversation. The team questions it, explores two directions and argues it out before you decide.' },
  { id: 'library', label: 'Library', icon: LayoutGrid, kicker: 'Curated component library', headline: 'Build smarter interfaces.', sub: 'Production-ready patterns with the spacing, states and logic behind each one.' },
  { id: 'kits', label: 'Kits', icon: Rocket, kicker: 'Start from zero', headline: 'The first screens, solved.', sub: 'Complete flows — sign-in, onboarding, checkout — in order, ready to paste and adapt.' },
  { id: 'icons', label: 'Icons', icon: Shapes, kicker: 'One consistent family', headline: 'Every glyph, every platform.', sub: 'Lucide icons tuned for web, iOS and Android — outline, tinted, solid and sketch — plus the logo set.' },
  { id: 'illustrations', label: 'Illustrations', icon: Brush, kicker: 'Your design shelf', headline: 'Art for the in-between.', sub: 'Saved references and reels, the recolourable Form collection, and 180 working motion interactions.' },
  { id: 'styles', label: 'Styles', icon: Palette, kicker: 'Complete visual systems', headline: 'Styles that belong together.', sub: 'Type, colour, shape and components from one family — shown as full pages, plus 120 homepage designs.' },
  { id: 'calculator', label: 'Calculator', icon: Calculator, kicker: 'Frames, grids, spacing', headline: 'Numbers that line up.', sub: 'Layout maths that lands on the pixel, with the working shown.' },
  { id: 'guidelines', label: 'Guidelines', icon: BookOpen, kicker: 'Foundations and patterns', headline: 'Defaults, with reasons.', sub: 'Every rule comes with the why behind it — and the case where it stops applying.' },
  { id: 'iris', label: 'Iris', icon: Eye, kicker: 'Why designs work', headline: 'See the move behind the design.', sub: 'Four operations, the techniques that serve them, the law behind each one, and real work that uses it.' },
  { id: 'discover', label: 'Discover', icon: Compass, kicker: 'Trends and industry news', headline: 'What design is talking about.', sub: 'Fresh reads pulled from the sources worth following.' },
];

export interface PageStat {
  value: string;
  label: string;
}

/** The Toolbar reports its live result count here; the page header shows it as the big stat. */
export const PageStatContext = createContext<(s: PageStat | null) => void>(() => {});

/** A detail view (a kit, an item) can take over the page hero: its own kicker, name and one-liner
 * replace the section hero, with a back control at the top left. */
export interface PageHero {
  kicker: string;
  headline: string;
  sub?: string;
  onBack?: () => void;
}
export const PageHeroContext = createContext<(h: PageHero | null) => void>(() => {});

/** Label shown beside a collapsed-rail icon on hover or keyboard focus. */
function RailTip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-hover px-2.5 py-1.5 text-[12.5px] font-medium text-ink opacity-0 shadow-lg transition-opacity duration-100 group-hover/rail:opacity-100 group-focus-visible/rail:opacity-100"
    >
      {label}
    </span>
  );
}

export function AppShell({ page, onNavigate, children }: { page: Page; onNavigate: (p: Page) => void; children: ReactNode }) {
  const [stat, setStat] = useState<PageStat | null>(null);
  const [hero, setHero] = useState<PageHero | null>(null);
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
  // Board already has its own rail and panels; keep Form's library rail collapsed so the canvas
  // keeps the width. Expanding by hand still works until the next time Board is opened.
  useEffect(() => {
    if (page === 'board') setSlim(true);
  }, [page]);
  // no page-change clearing here: the detail view that set the hero clears it on unmount.
  // An AppShell-level clear also fires after the detail's mount effect on a fresh page load
  // and wipes the hero the detail just set.
  const hash = useHash();
  // the Board is full-bleed throughout: its file tabs, the file browser and an open editor fill the page
  const fullBleed = page === 'board';
  void hash;
  const current = NAV.find((n) => n.id === page)!;
  const h = hero ?? current;

  return (
    <div className="app-chrome flex h-full">
      <aside className={`flex shrink-0 flex-col border-r border-line bg-panel transition-[width] duration-150 ${slim ? 'w-[64px] p-2.5' : 'w-[208px] p-3 max-lg:w-[184px]'}`}>
        {slim ? (
          /* collapsed: the logo IS the expand control — it morphs into the panel icon on hover */
          <div className="flex justify-center pb-4 pt-2.5">
            <button className="group/logo group/rail relative grid size-10 place-items-center rounded-lg hover:bg-hover" onClick={() => setSlim(false)} aria-label="Expand sidebar">
              <span className="text-accent group-hover/logo:hidden">
                <FormMark size={24} />
              </span>
              <span className="hidden text-ink group-hover/logo:block">
                <PanelLeftOpen size={18} strokeWidth={1.8} />
              </span>
              <RailTip label="Expand sidebar" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-2 pb-4 pt-2.5">
            <span className="text-accent" title="form. — your personal design shelf">
              <FormMark size={26} />
            </span>
            <span className="font-display text-[20px] font-medium leading-none tracking-[-0.03em]">form.</span>
            <button className="icon-btn ml-auto shrink-0" onClick={() => setSlim(true)} title="Collapse sidebar" aria-label="Collapse sidebar">
              <PanelLeftClose size={16} />
            </button>
          </div>
        )}
        {!slim && <span className="label-caps px-3 pb-2.5">Library</span>}
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${slim ? 'group/rail relative justify-center !px-0' : ''}`}
              data-active={page === n.id}
              onClick={() => onNavigate(n.id)}
              aria-label={slim ? n.label : undefined}
              aria-current={page === n.id ? 'page' : undefined}
            >
              <n.icon size={18} strokeWidth={1.6} className="shrink-0" />
              {slim ? <RailTip label={n.label} /> : n.label}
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
        {fullBleed ? (
          <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
        ) : (
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className={`flex items-end justify-between gap-8 px-8 max-lg:px-6 ${hero ? 'border-b border-line pb-6 pt-7' : 'pb-6 pt-7'}`}>
            {hero ? (
              /* detail hero: one compact row — back, name, industry pill — with a one-line sub */
              <div className="flex min-w-0 flex-col gap-2.5">
                <div className="flex min-w-0 items-center gap-4">
                  {hero.onBack && (
                    <button
                      className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-panel text-muted transition-colors hover:bg-hover hover:text-ink"
                      onClick={hero.onBack}
                      aria-label="Back"
                      title="Back"
                    >
                      <ChevronLeft size={17} />
                    </button>
                  )}
                  <h1 className="truncate font-display text-[32px] font-medium leading-none tracking-[-0.03em]">{hero.headline}</h1>
                  <span className="shrink-0 rounded-[6px] border border-accent/50 px-2 py-[5px] text-[10px] font-semibold uppercase leading-none tracking-[0.14em] text-accent">{hero.kicker}</span>
                </div>
                {hero.sub && (
                  <p className={`max-w-[860px] truncate text-[13.5px] text-muted ${hero.onBack ? 'pl-[52px]' : ''}`} title={hero.sub}>
                    {hero.sub}
                  </p>
                )}
              </div>
            ) : (
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">{h.kicker}</span>
                <h1 className="mt-2.5 font-display text-[clamp(30px,3.4vw,44px)] font-medium leading-[1.05] tracking-[-0.04em]">{h.headline}</h1>
                <p className="mt-2.5 max-w-[560px] text-[14px] leading-relaxed text-muted">{h.sub}</p>
              </div>
            )}
            {stat && (
              <div className="flex shrink-0 items-center gap-3 pb-1 max-md:hidden">
                <span className="font-display text-[42px] font-medium leading-none tracking-[-0.02em] text-accent tabular-nums">{stat.value}</span>
                <span className="max-w-[128px] text-[10px] font-medium uppercase leading-[1.5] tracking-[0.13em] text-muted">{stat.label}</span>
              </div>
            )}
          </div>
          <PageStatContext.Provider value={setStat}>
            <PageHeroContext.Provider value={setHero}>{children}</PageHeroContext.Provider>
          </PageStatContext.Provider>
        </main>
        )}
      </div>
    </div>
  );
}
