import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Braces, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Layers, Maximize2, Monitor, Palette, X } from 'lucide-react';
import { KITS, fontsUrl, kitCss, kitTailwind, type Kit } from '../styles/kits';
import { HERO_H, HERO_W, KBadge, KButton, KCard, KInput } from '../styles/KitHero';
import { LANDING_LINKS, kitScreens, type KitScreenDef } from '../styles/KitScreens';
import { copyForFigma, copyForFigmaParts, copyText } from '../lib/copy';
import { useToast } from '../lib/toast';
import { Toolbar, countLabel } from '../components/Toolbar';
import { PageHeroContext } from '../layout/AppShell';
import { MultiSelect } from '../components/MultiSelect';
import { Combos } from '../styles/Combos';
import { HomepageGallery } from '../form/HomepageGallery';
import { FigmaIcon } from '../components/FigmaIcon';

/** Load every kit's Google Fonts once. */
function useKitFonts() {
  useEffect(() => {
    if (document.getElementById('kit-fonts')) return;
    const l = document.createElement('link');
    l.id = 'kit-fonts';
    l.rel = 'stylesheet';
    l.href = fontsUrl();
    document.head.appendChild(l);
  }, []);
}

/** A 1280×800 kit screen scaled to fit its box width. */
function Scaled({ kit, screens, idx = 0, onRoot }: { kit: Kit; screens?: KitScreenDef[]; idx?: number; onRoot?: (el: HTMLElement | null, scale: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const rootEl = useRef<HTMLElement | null>(null);
  const [scale, setScale] = useState(0.3);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / HERO_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    onRoot?.(rootEl.current, scale);
  });
  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ height: HERO_H * scale }}>
      <div style={{ width: HERO_W, height: HERO_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <ScreenStage kit={kit} screens={screens ?? kitScreens(kit)} idx={idx} onRoot={(el) => (rootEl.current = el)} />
      </div>
    </div>
  );
}

/** The active screen with a smart-animate style transition: the old screen holds still underneath
 * while the new one fades in on top, so shared chrome (nav, strips) stays pixel-frozen and only
 * the parts that differ appear to change. */
function ScreenStage({ kit, screens, idx, onRoot }: { kit: Kit; screens: KitScreenDef[]; idx: number; onRoot?: (el: HTMLElement | null) => void }) {
  const [prev, setPrev] = useState<{ idx: number; key: number } | null>(null);
  const last = useRef(idx);
  useEffect(() => {
    if (idx === last.current) return;
    setPrev({ idx: last.current, key: Date.now() });
    last.current = idx;
    const t = setTimeout(() => setPrev(null), 380);
    return () => clearTimeout(t);
  }, [idx]);
  const cur = screens[Math.min(idx, screens.length - 1)];
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const links = LANDING_LINKS[kit.id];
    if (!links || !stage.current) return;
    stage.current.querySelectorAll<HTMLElement>('[data-role]').forEach((el) => {
      const to = links[el.dataset.role ?? ''];
      if (to && !el.hasAttribute('data-goto')) el.setAttribute('data-goto', to);
    });
  });
  return (
    <div ref={stage} style={{ width: HERO_W, height: HERO_H, position: 'relative', overflow: 'hidden' }}>
      {prev && (
        <div key={prev.key} style={{ position: 'absolute', inset: 0 }}>
          {screens[prev.idx].C({ k: kit })}
        </div>
      )}
      <div key={cur.id} ref={(el) => onRoot?.((el?.firstElementChild as HTMLElement) ?? null)} className={prev ? 'screen-fade-in' : undefined} style={{ position: 'absolute', inset: 0 }}>
        {cur.C({ k: kit })}
      </div>
    </div>
  );
}

/** Click navigation between kit screens: [data-goto] hotspots jump; a dead click flashes them. */
function protoClick(e: React.MouseEvent<HTMLElement>, screens: KitScreenDef[], setIdx: (i: number) => void) {
  if (screens.length < 2) return;
  const hit = (e.target as HTMLElement).closest('[data-goto]');
  const id = hit?.getAttribute('data-goto');
  const i = id ? screens.findIndex((sc) => sc.id === id) : -1;
  if (i >= 0 && hit) {
    hit.classList.add('goto-pressed');
    setTimeout(() => {
      hit.classList.remove('goto-pressed');
      setIdx(i);
    }, 140);
    return;
  }
  const host = e.currentTarget;
  host.classList.add('show-hotspots');
  setTimeout(() => host.classList.remove('show-hotspots'), 700);
}

/** Full-screen prototype view: one screen at a time, ←/→ to move, Esc to leave. */
function Theatre({ kit, screens, idx, setIdx, onClose }: { kit: Kit; screens: KitScreenDef[]; idx: number; setIdx: (i: number) => void; onClose: () => void }) {
  const toast = useToast();
  const stageEl = useRef<HTMLElement | null>(null);
  const [scale, setScale] = useState(0.5);
  const fit = useCallback(() => setScale(Math.min((window.innerWidth - 120) / HERO_W, (window.innerHeight - 150) / HERO_H)), []);
  useLayoutEffect(() => {
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [fit]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'ArrowRight') setIdx(Math.min(idx + 1, screens.length - 1));
      if (e.key === 'ArrowLeft') setIdx(Math.max(idx - 1, 0));
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [idx, screens.length, setIdx, onClose]);
  const screen = screens[idx];
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm">
      <div className="flex h-14 shrink-0 items-center gap-3 px-5 text-white/90">
        <span className="text-[14px] font-semibold">{kit.name}</span>
        <span className="text-[13px] text-white/50">· {screen.name}</span>
        <span className="ml-auto font-mono text-[12px] text-white/50">{idx + 1} / {screens.length}</span>
        <button
          className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-[12.5px] font-medium hover:bg-white/20"
          onClick={async () => {
            const el = stageEl.current;
            if (!el) return;
            await copyForFigma(el, scale, `${kit.name} · ${screen.name}`, 'web');
            toast('Copied · press ⌘V in Figma to paste with auto layout');
          }}
        >
          <FigmaIcon size={13} /> Copy for Figma
        </button>
        <button className="rounded-lg p-2 hover:bg-white/10" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <button
          className="absolute left-4 z-10 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 disabled:opacity-30"
          onClick={() => setIdx(Math.max(idx - 1, 0))}
          disabled={idx === 0}
          aria-label="Previous screen"
        >
          <ChevronLeft size={20} />
        </button>
        <div style={{ width: HERO_W * scale, height: HERO_H * scale }} className="overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10" onClickCapture={(e) => protoClick(e, screens, setIdx)}>
          <div style={{ width: HERO_W, height: HERO_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <ScreenStage kit={kit} screens={screens} idx={idx} onRoot={(el) => (stageEl.current = el)} />
          </div>
        </div>
        <button
          className="absolute right-4 z-10 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 disabled:opacity-30"
          onClick={() => setIdx(Math.min(idx + 1, screens.length - 1))}
          disabled={idx === screens.length - 1}
          aria-label="Next screen"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="flex h-12 shrink-0 items-center justify-center gap-1.5">
        {screens.map((sc, i) => (
          <button key={sc.id} onClick={() => setIdx(i)} aria-label={sc.name} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/30 hover:bg-white/60'}`} />
        ))}
      </div>
    </div>
  );
}

function Swatch({ name, value, note, onCopy }: { name: string; value: string; note: string; onCopy: (v: string) => void }) {
  return (
    <button onClick={() => onCopy(value)} className="group flex items-center gap-3 rounded-xl p-2 text-left hover:bg-hover" title={`Copy ${value}`}>
      <span className="size-11 shrink-0 rounded-[10px] ring-1 ring-white/10" style={{ background: value }} />
      <span className="flex min-w-0 flex-col">
        <span className="text-[13px] font-medium">{name}</span>
        <span className="truncate font-mono text-[11.5px] text-muted">{value}</span>
        <span className="truncate text-[11.5px] text-muted">{note}</span>
      </span>
      <Copy size={12} className="ml-auto shrink-0 text-muted opacity-0 group-hover:opacity-100" />
    </button>
  );
}

const ROLE_NOTES: Record<keyof Kit['colors'], string> = {
  bg: 'Page background',
  surface: 'Cards, panels',
  raised: 'Inputs, raised fills',
  ink: 'Headings, body text',
  muted: 'Secondary text',
  border: 'Dividers, outlines',
  primary: 'Primary action',
  onPrimary: 'Text on primary',
  accent: 'Highlights, badges',
  glow: 'Gradients, glow',
  success: 'Positive states',
  danger: 'Errors, destructive',
  gain: 'Market gain · up',
  loss: 'Market loss · down',
};

function KitDetail({ kit, onBack }: { kit: Kit; onBack: () => void }) {
  const toast = useToast();
  const [fmt, setFmt] = useState<'css' | 'tw'>('css');
  const hero = useRef<{ el: HTMLDivElement | null; scale: number }>({ el: null, scale: 1 });
  const screens = useMemo(() => kitScreens(kit), [kit]);
  const [screenIdx, setScreenIdx] = useState(0);
  const [theatre, setTheatre] = useState(false);
  const [view, setView] = useState<'screens' | 'system'>('screens');
  const [turning, setTurning] = useState(false);
  const [copyMenu, setCopyMenu] = useState(false);
  useEffect(() => {
    if (!copyMenu) return;
    const close = () => setCopyMenu(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [copyMenu]);
  const copyScreen = async () => {
    const { el, scale } = hero.current;
    if (!el) return;
    await copyForFigma(el, scale, `${kit.name} · ${screens[Math.min(screenIdx, screens.length - 1)].name.toLowerCase()}`, 'web');
    toast('Copied · press ⌘V in Figma to paste with auto layout');
  };
  const copyKit = async () => {
    const parts = [
      hero.current.el && { el: hero.current.el, scale: hero.current.scale, name: `${kit.name} · landing` },
      typeRef.current && { el: typeRef.current, name: `${kit.name} · typography` },
      colourRef.current && { el: colourRef.current, name: `${kit.name} · colour` },
      compsRef.current && { el: compsRef.current, name: `${kit.name} · components` },
    ].filter(Boolean) as { el: HTMLElement; scale?: number; name: string }[];
    if (!parts.length) return;
    await copyForFigmaParts(parts, `${kit.name} · brand kit`, 'web');
    toast('Copied full kit · press ⌘V in Figma');
  };
  const flipView = () => {
    setTurning(true);
    setTimeout(() => {
      setView((v) => (v === 'screens' ? 'system' : 'screens'));
      setTurning(false);
    }, 190);
  };
  const screen = screens[Math.min(screenIdx, screens.length - 1)];
  const typeRef = useRef<HTMLElement | null>(null);
  const colourRef = useRef<HTMLElement | null>(null);
  const compsRef = useRef<HTMLElement | null>(null);
  const copySection = async (el: HTMLElement | null, what: string) => {
    if (!el) return;
    await copyForFigma(el, 1, `${k.name} · ${what}`, 'web');
    toast('Copied · press ⌘V in Figma to paste with auto layout');
  };
  const code = fmt === 'css' ? kitCss(kit) : kitTailwind(kit);
  const k = kit;
  const copy = async (v: string, what = v) => {
    await copyText(v);
    toast(`Copied ${what}`);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onBack();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);
  const setHero = useContext(PageHeroContext);
  useEffect(() => {
    setHero({ kicker: kit.industry, headline: kit.name, sub: kit.mood, onBack });
    return () => setHero(null);
    // the back handler is a stable closure; re-register only when the kit changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kit.id, setHero]);

  const systemPanel = (
    <div className="flex flex-col gap-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          {/* type */}
          <section ref={typeRef} className="min-w-0 rounded-2xl bg-surface p-6 ring-1 ring-line">
            <div className="mb-4 flex items-center justify-between">
              <div className="label-caps">Typography</div>
              <button className="flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-ink" onClick={() => copySection(typeRef.current, 'typography')}>
                <FigmaIcon size={12} /> Copy
              </button>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {[
                ['Display', k.fonts.display.family, k.fonts.display.weight, `${k.fonts.display.tracking}em tracking`],
                ['Body', k.fonts.body.family, k.fonts.body.weight, '1.5 line height'],
              ].map(([role, fam, w, meta]) => (
                <button key={role as string} onClick={() => copy(`font-family: '${fam}'; font-weight: ${w};`, `${fam}`)} className="flex flex-col gap-2 rounded-xl p-3 text-left hover:bg-hover">
                  <span className="text-[12px] text-muted">{role as string}</span>
                  <span style={{ fontFamily: `'${fam}'`, fontWeight: w as number, fontSize: 56, lineHeight: 1, letterSpacing: role === 'Display' ? `${k.fonts.display.tracking}em` : undefined }}>Aa</span>
                  <span className="text-[14px] font-semibold">{fam as string}</span>
                  <span className="text-[12px] text-muted">
                    {w as number} · {meta as string}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5">
              {[
                [64, 'Hero'],
                [40, 'H1'],
                [28, 'H2'],
                [20, 'H3'],
              ].map(([size, label]) => (
                <div key={label} className="flex items-baseline gap-4">
                  <span className="w-16 shrink-0 font-mono text-[11.5px] text-muted">
                    {label} {size}
                  </span>
                  <span
                    className="truncate"
                    style={{ fontFamily: `'${k.fonts.display.family}'`, fontWeight: k.fonts.display.weight, fontSize: size as number, lineHeight: 1.1, letterSpacing: `${k.fonts.display.tracking}em`, textTransform: k.fonts.display.upper ? 'uppercase' : undefined }}
                  >
                    {k.hero.headline}
                  </span>
                </div>
              ))}
              <p style={{ fontFamily: `'${k.fonts.body.family}'`, fontSize: 16, lineHeight: 1.6 }} className="text-[#3c3b37]">
                Body 16 · {k.hero.sub}
              </p>
            </div>
          </section>

          {/* colour */}
          <section ref={colourRef} className="rounded-2xl bg-surface p-6 ring-1 ring-line">
            <div className="mb-3 flex items-center justify-between">
              <div className="label-caps">Colour</div>
              <button className="flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-ink" onClick={() => copySection(colourRef.current, 'colour')}>
                <FigmaIcon size={12} /> Copy
              </button>
            </div>
            <div className="mb-4 flex h-14 overflow-hidden rounded-xl ring-1 ring-black/10">
              {(['bg', 'surface', 'primary', 'accent', 'glow', 'ink'] as const).map((r) => (
                <span key={r} className="flex-1" style={{ background: k.colors[r] }} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {(Object.keys(k.colors) as (keyof Kit['colors'])[]).map((r) => {
                const v = k.colors[r];
                return v ? <Swatch key={r} name={r} value={v} note={ROLE_NOTES[r]} onCopy={(val) => copy(val)} /> : null;
              })}
            </div>
          </section>
        </div>

        {/* components in the kit */}
        <section ref={compsRef} className="rounded-2xl p-8 ring-1 ring-black/[0.06]" style={{ background: k.colors.bg, fontFamily: `'${k.fonts.body.family}'` }}>
          <div className="mb-5 flex items-center justify-between">
            <div className="label-caps" style={{ color: k.colors.ink, opacity: 0.6 }}>
              Components
            </div>
            <button className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: k.colors.muted }} onClick={() => copySection(compsRef.current, 'components')}>
              <FigmaIcon size={12} /> Copy
            </button>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <KCard k={k} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span style={{ color: k.colors.muted, fontSize: 13, fontWeight: 600 }}>Buttons</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <KButton k={k}>{k.hero.cta}</KButton>
                <KButton k={k} kind="secondary">
                  {k.hero.cta2}
                </KButton>
                <KButton k={k} kind="ghost" size="sm">
                  Learn more
                </KButton>
              </div>
              <span style={{ color: k.colors.muted, fontSize: 13, fontWeight: 600, marginTop: 6 }}>Badges</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <KBadge k={k}>New</KBadge>
                <KBadge k={k} tone="success">
                  <Check size={12} /> Active
                </KBadge>
                <KBadge k={k} tone="neutral">
                  Draft
                </KBadge>
              </div>
            </KCard>
            <KCard k={k} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <KInput k={k} label="Email" placeholder="you@company.com" />
              <KInput k={k} label="Name" value="Sam Rivera" />
              <KButton k={k} style={{ width: '100%' }}>
                {k.hero.cta}
              </KButton>
            </KCard>
            <KCard k={k} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ color: k.colors.muted, fontSize: 13 }}>{k.hero.card.meta}</span>
              <span style={{ fontFamily: `'${k.fonts.display.family}'`, fontWeight: k.fonts.display.weight, fontSize: 28, lineHeight: 1.1, color: k.colors.ink, letterSpacing: `${k.fonts.display.tracking}em` }}>{k.hero.card.title}</span>
              <span style={{ color: k.colors.muted, fontSize: 15, lineHeight: 1.5 }}>{k.hero.card.body}</span>
              <div style={{ display: 'flex', gap: 24, marginTop: 'auto', paddingTop: 10, borderTop: `1px solid ${k.colors.border}` }}>
                {k.hero.stats.slice(0, 2).map(([v, l]) => (
                  <span key={l} style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, fontSize: 20, color: k.colors.ink }}>{v}</span>
                    <span style={{ fontSize: 12.5, color: k.colors.muted }}>{l}</span>
                  </span>
                ))}
              </div>
            </KCard>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          {/* shape, depth, spacing */}
          <section className="rounded-2xl bg-surface p-6 ring-1 ring-line">
            <div className="label-caps mb-4">Shape, depth and spacing</div>
            <div className="grid grid-cols-4 gap-4">
              {(
                [
                  ['sm', k.radius.sm],
                  ['md', k.radius.md],
                  ['lg', k.radius.lg],
                  ['button', k.radius.button],
                ] as const
              ).map(([n, r]) => (
                <button key={n} onClick={() => copy(`${r}px`, `radius ${n}`)} className="flex flex-col items-center gap-2 rounded-xl p-2 hover:bg-hover">
                  <span className="size-14 border-2" style={{ borderRadius: Math.min(r, 28), borderColor: k.colors.primary, background: `color-mix(in srgb, ${k.colors.primary} 10%, white)` }} />
                  <span className="text-[12px]">
                    {n} · {r >= 999 ? 'pill' : `${r}px`}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">
              <button onClick={() => copy(`box-shadow: ${k.shadow};`, 'shadow')} className="flex flex-col gap-2 rounded-xl p-3 text-left hover:bg-hover">
                <span className="grid h-20 place-items-center rounded-xl" style={{ background: k.colors.bg }}>
                  <span className="h-10 w-24" style={{ background: k.colors.surface, borderRadius: k.radius.md, boxShadow: k.shadow === 'none' ? `0 0 0 1px ${k.colors.border}` : k.shadow }} />
                </span>
                <span className="text-[12px] text-muted">Shadow · {k.shadow === 'none' ? 'flat, hairline borders' : 'card elevation'}</span>
              </button>
              <div className="flex flex-col justify-center gap-2 p-3 text-[12.5px]">
                {(
                  [
                    ['Section', k.spacing.section],
                    ['Card padding', k.spacing.card],
                    ['Gap', k.spacing.gap],
                  ] as const
                ).map(([l, v]) => (
                  <span key={l} className="flex items-center gap-3">
                    <span className="h-2.5 rounded-sm bg-[#f9a8d4]" style={{ width: v / 2 }} />
                    <span className="text-muted">{l}</span>
                    <span className="ml-auto font-mono">{v}px</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* export */}
          <section className="flex flex-col rounded-2xl bg-surface p-6 ring-1 ring-line">
            <div className="mb-3 flex items-center gap-3">
              <span className="label-caps">Export</span>
              <div className="seg-group ml-auto" role="tablist">
                {(
                  [
                    ['css', 'CSS variables'],
                    ['tw', 'Tailwind v4'],
                  ] as const
                ).map(([id, l]) => (
                  <button key={id} role="tab" aria-selected={fmt === id} className="seg" data-active={fmt === id} onClick={() => setFmt(id)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <pre className="max-h-[300px] flex-1 overflow-auto rounded-lg bg-[#101515] p-4 font-mono text-[11.5px] leading-relaxed text-[#e8e8e3]">{code}</pre>
          </section>
        </div>
    </div>
  );

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2 px-6 pb-2 pt-7">
        {view === 'screens' && screens.length > 1 && (
          <div className="seg-group">
            {screens.map((sc, i) => (
              <button key={sc.id} className="seg" data-active={i === screenIdx} onClick={() => setScreenIdx(i)}>
                {sc.name}
              </button>
            ))}
          </div>
        )}
        <span className="flex-1" />
        <div className="relative flex">
          <button className="btn btn-primary h-9 rounded-r-none" onClick={copyScreen}>
            <FigmaIcon size={14} /> Copy for Figma
          </button>
          <button
            className="btn btn-primary h-9 rounded-l-none border-l border-l-black/20 !px-2"
            aria-label="More copy options"
            onClick={(e) => {
              e.stopPropagation();
              setCopyMenu((v) => !v);
            }}
          >
            <ChevronDown size={15} />
          </button>
          {copyMenu && (
            <div className="absolute right-0 top-10 z-30 flex w-60 flex-col rounded-xl border border-line bg-panel p-1.5 shadow-xl">
              <button className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium hover:bg-hover" onClick={copyKit}>
                <Layers size={14} className="text-accent" /> Full kit for Figma
                <span className="ml-auto text-[11px] text-muted">4 frames</span>
              </button>
              <button className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium hover:bg-hover" onClick={() => copy(kitCss(k), 'CSS variables')}>
                <Braces size={14} className="text-muted" /> CSS variables
              </button>
              <button className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium hover:bg-hover" onClick={() => copy(kitTailwind(k), 'Tailwind theme')}>
                <Braces size={14} className="text-muted" /> Tailwind theme
              </button>
            </div>
          )}
        </div>
        <button className="btn h-9" onClick={flipView} title={view === 'screens' ? 'View design system' : 'View screens'}>
          {view === 'screens' ? (
            <>
              <Palette size={14} /> Design system
            </>
          ) : (
            <>
              <Monitor size={14} /> Screens
            </>
          )}
        </button>
      </div>

      <div className="flex flex-col gap-10 p-6 pt-5">
        <div className="flex flex-col gap-3">
          <div style={{ perspective: 1800 }}>
            <div style={{ transform: turning ? 'rotateY(90deg)' : 'rotateY(0deg)', transition: 'transform 190ms ease' }}>
              {view === 'screens' ? (
                <div className="group/screen relative overflow-hidden rounded-2xl shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] ring-1 ring-black/10" onClickCapture={(e) => protoClick(e, screens, setScreenIdx)}>
                  <Scaled kit={k} screens={screens} idx={screenIdx} onRoot={(el, scale) => (hero.current = { el: el as HTMLDivElement | null, scale })} />
                  <button
                    className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg bg-black/60 px-3 py-1.5 text-[12.5px] font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover/screen:opacity-100 hover:bg-black/80"
                    onClick={() => setTheatre(true)}
                  >
                    <Maximize2 size={13} /> Maximize
                  </button>
                </div>
              ) : (
                <div className="overflow-y-auto rounded-2xl" style={{ aspectRatio: '1280 / 800' }}>
                  {systemPanel}
                </div>
              )}
            </div>
          </div>
        </div>
        {theatre && <Theatre kit={k} screens={screens} idx={screenIdx} setIdx={setScreenIdx} onClose={() => setTheatre(false)} />}

        {view === 'screens' && <div aria-hidden className="pointer-events-none fixed top-0 -left-[20000px] w-[1200px]">{systemPanel}</div>}
      </div>
    </div>
  );
}

export function Styles() {
  useKitFonts();
  const [open, setOpen] = useState<string | null>(() => window.location.hash.split('/')[2]?.split('?')[0] ?? null);
  const [query, setQuery] = useState('');
  const [comboQuery, setComboQuery] = useState('');
  const [industries, setIndustries] = useState<string[]>([]);
  const [mode, setMode] = useState<'all' | 'light' | 'dark'>('all');

  useEffect(() => {
    const on = () => setOpen(window.location.hash.split('/')[2]?.split('?')[0] ?? null);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const options = useMemo(() => [...new Set(KITS.map((k) => k.industry))].map((i) => ({ value: i, label: i, count: KITS.filter((k) => k.industry === i).length })), []);
  const q = query.trim().toLowerCase();
  const visible = KITS.filter(
    (k) =>
      (mode === 'all' || k.mode === mode) &&
      (!industries.length || industries.includes(k.industry)) &&
      (!q || [k.name, k.mood, k.industry, k.fonts.display.family, k.fonts.body.family, ...k.tags].join(' ').toLowerCase().includes(q)),
  );

  const kit = KITS.find((k) => k.id === open);
  if (kit) return <KitDetail kit={kit} onBack={() => (window.location.hash = '/styles')} />;
  const views = (
    <div className="seg-group" role="tablist" aria-label="Styles view">
      <button role="tab" aria-selected={!open} data-active={!open} className="seg" onClick={() => (window.location.hash = '/styles')}>
        Kits
      </button>
      <button role="tab" aria-selected={open === 'combinations'} data-active={open === 'combinations'} className="seg" onClick={() => (window.location.hash = '/styles/combinations')}>
        Colour combinations
      </button>
      <button role="tab" aria-selected={open === 'homepages'} data-active={open === 'homepages'} className="seg" onClick={() => (window.location.hash = '/styles/homepages')}>
        Homepage gallery
      </button>
    </div>
  );
  // the handed-over homepage designs: Studio edition and the Foundations studies
  if (open === 'homepages') return <HomepageGallery views={views} />;
  // same toolbar in both views: search on the left (it searches whichever view is open), switch on the right
  if (open === 'combinations')
    return (
      <div className="flex flex-col">
        <Toolbar search={{ value: comboQuery, onChange: setComboQuery, placeholder: 'Search combinations, colours, hex…' }}>{views}</Toolbar>
        <Combos query={comboQuery} />
      </div>
    );

  return (
    <div className="flex flex-col">
      <Toolbar search={{ value: query, onChange: setQuery, placeholder: 'Search styles, fonts, moods…', count: countLabel(visible.length, 'style') }}>
        <div className="seg-group" role="tablist">
          {(['all', 'light', 'dark'] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} className="seg capitalize" data-active={mode === m} onClick={() => setMode(m)}>
              {m}
            </button>
          ))}
        </div>
        <MultiSelect label="Industry" options={options} selected={industries} onChange={setIndustries} align="right" />
        {/* last, so the view switch sits in the same place in both views */}
        {views}
      </Toolbar>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(440px,100%),1fr))] gap-x-6 gap-y-10 p-6">
        {visible.map((k) => (
          <a key={k.id} href={`#/styles/${k.id}`} className="group flex flex-col gap-3">
            <div className="overflow-hidden rounded-2xl ring-1 ring-black/10 transition-shadow group-hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.4)]">
              <Scaled kit={k} />
            </div>
            <div className="flex items-start gap-3 px-1">
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{k.name}</h3>
                <p className="mt-0.5 truncate text-[13px] text-muted">
                  <span style={{ fontFamily: `'${k.fonts.display.family}'`, fontWeight: k.fonts.display.weight }} className="text-ink">
                    {k.fonts.display.family}
                  </span>{' '}
                  + {k.fonts.body.family} · {k.industry}
                </p>
              </div>
              <div className="flex shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
                {(['bg', 'surface', 'primary', 'accent', 'ink'] as const).map((r) => (
                  <span key={r} className="size-5" style={{ background: k.colors[r] }} />
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
