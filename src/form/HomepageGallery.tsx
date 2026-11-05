import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Copy, Download, ExternalLink, Monitor, Smartphone } from 'lucide-react';
import { Toolbar, countLabel } from '../components/Toolbar';
import { MultiSelect, SelectedChips, type MultiOption } from '../components/MultiSelect';
import { PageHeroContext } from '../layout/AppShell';
import { useHash } from '../lib/route';
import { useToast } from '../lib/toast';
import { copyText } from '../lib/copy';
import { HOMEPAGES, HOMEPAGE_STYLES, INDUSTRIES, PHOTO_CREDITS, homepageDoc, industryOf, styleOf, type Homepage } from './data';
import { downloadText, selfContained } from './export';

/**
 * Styles → Homepage gallery: 120 homepages in two editions, laid out like the kits.
 * #/styles/homepages            the grid
 * #/styles/homepages/<id>       one homepage, live, with its direction beside it
 */
export function HomepageGallery({ views }: { views: ReactNode }) {
  const hash = useHash();
  const id = hash.split('/')[3]?.split('?')[0];
  const concept = id ? HOMEPAGES.find((c) => c.id === id) : undefined;
  if (concept) return <HomepageDetail concept={concept} onBack={() => (window.location.hash = '/styles/homepages')} />;
  return <HomepageGrid views={views} />;
}

function HomepageGrid({ views }: { views: ReactNode }) {
  const [edition, setEdition] = useState<'studio' | 'foundations'>('studio');
  const [query, setQuery] = useState('');
  const [styles, setStyles] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);

  const inEdition = useMemo(() => HOMEPAGES.filter((c) => c.edition === edition), [edition]);
  const styleOptions = useMemo<MultiOption[]>(
    () => HOMEPAGE_STYLES.map((s) => ({ value: s.id, label: s.name, count: inEdition.filter((c) => c.style === s.id).length })).filter((o) => o.count),
    [inEdition],
  );
  const industryOptions = useMemo<MultiOption[]>(
    () => INDUSTRIES.map((i) => ({ value: i.id, label: i.label, count: inEdition.filter((c) => c.industry === i.id).length })).filter((o) => o.count),
    [inEdition],
  );
  const q = query.trim().toLowerCase();
  const visible = inEdition.filter(
    (c) =>
      (!styles.length || styles.includes(c.style)) &&
      (!industries.length || industries.includes(c.industry)) &&
      (!q || [c.brand, c.title, c.headline, styleOf(c)?.name, industryOf(c)?.label, ...c.traits, c.fonts].filter(Boolean).join(' ').toLowerCase().includes(q)),
  );
  const filtered = styles.length > 0 || industries.length > 0;

  return (
    <div className="flex flex-col">
      <Toolbar
        search={{ value: query, onChange: setQuery, placeholder: 'Search homepages, brands, styles…', count: countLabel(visible.length, 'homepage') }}
        below={
          filtered ? (
            <>
              <SelectedChips options={styleOptions} selected={styles} onChange={setStyles} />
              <SelectedChips options={industryOptions} selected={industries} onChange={setIndustries} />
              <button className="ml-1 text-[12.5px] font-medium text-muted hover:text-ink" onClick={() => { setStyles([]); setIndustries([]); }}>
                Clear all
              </button>
            </>
          ) : null
        }
      >
        <div className="seg-group" role="tablist" aria-label="Edition">
          {(
            [
              ['studio', 'Studio edition'],
              ['foundations', 'Foundations'],
            ] as const
          ).map(([id, l]) => (
            <button key={id} role="tab" aria-selected={edition === id} data-active={edition === id} className="seg" onClick={() => setEdition(id)}>
              {l}
            </button>
          ))}
        </div>
        <MultiSelect label="Style" options={styleOptions} selected={styles} onChange={setStyles} placeholder="Search styles…" align="right" />
        <MultiSelect label="Industry" options={industryOptions} selected={industries} onChange={setIndustries} placeholder="Search industries…" align="right" />
        {/* last, so the view switch sits in the same place in every view */}
        {views}
      </Toolbar>

      <div className="flex items-baseline gap-3 px-6 pt-6">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{edition === 'studio' ? 'Studio edition' : 'Foundations'}</h2>
        <span className="text-[13px] tabular-nums text-muted">{visible.length}</span>
        <p className="ml-auto text-[13px] text-muted max-md:hidden">{edition === 'studio' ? 'Sixty individually composed homepages across ten visual directions.' : 'The original sixty studies: each direction applied to six industries.'}</p>
      </div>

      {visible.length === 0 ? (
        <p className="p-6 text-[13px] text-muted">Nothing matches “{query}”.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(440px,100%),1fr))] gap-x-6 gap-y-10 p-6">
          {visible.map((c) => {
            const s = styleOf(c);
            const i = industryOf(c);
            return (
              <a key={c.id} href={`#/styles/homepages/${c.id}`} className="group flex flex-col gap-3">
                <div className="overflow-hidden rounded-2xl ring-1 ring-black/10 transition-shadow group-hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.4)]" style={{ aspectRatio: '3 / 2', background: c.palette[0] }}>
                  <img src={c.poster} alt={`${c.brand} homepage`} loading="lazy" className="block h-full w-full object-cover" />
                </div>
                <div className="flex items-start gap-3 px-1">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{c.brand}</h3>
                    <p className="mt-0.5 truncate text-[13px] text-muted">
                      {s?.name} · {i?.short ?? i?.label}
                    </p>
                  </div>
                  <div className="flex shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
                    {c.palette.map((hex, n) => (
                      <span key={n} className="size-5" style={{ background: hex ?? '#fff' }} />
                    ))}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}

      <p className="px-6 pb-8 text-[12px] leading-relaxed text-muted">
        Fictional brands with illustrative content. Photography:{' '}
        {PHOTO_CREDITS.map((a, n) => (
          <span key={a.key}>
            {n > 0 && ', '}
            <a href={a.source} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-2 hover:text-ink">
              {a.name}
            </a>
          </span>
        ))}
        . Fonts under the SIL Open Font License.
      </p>
    </div>
  );
}

/** The page at its real width, scaled to fit; it scrolls inside the frame. */
function ScaledPage({ url, width, height, max }: { url: string; width: number; height: number; max?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, (max ?? el.clientWidth) / width, el.clientWidth / width));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  return (
    <div ref={box} className="flex w-full justify-center">
      <div className="overflow-hidden rounded-2xl shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] ring-1 ring-black/10" style={{ width: width * scale, height: height * scale }}>
        <iframe src={url} title="Homepage" style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left', border: 0, display: 'block' }} sandbox="allow-scripts allow-same-origin" />
      </div>
    </div>
  );
}

function HomepageDetail({ concept: c, onBack }: { concept: Homepage; onBack: () => void }) {
  const toast = useToast();
  const s = styleOf(c);
  const i = industryOf(c);
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [busy, setBusy] = useState(false);
  const setHero = useContext(PageHeroContext);
  useEffect(() => {
    setHero({ kicker: s?.name ?? c.style, headline: c.brand, sub: c.edition === 'studio' ? c.title : c.headline, onBack });
    return () => setHero(null);
    // the back handler is a stable closure; re-register only when the homepage changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.id, setHero]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onBack();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  const withDoc = async (what: string, fn: (html: string) => void | Promise<void>) => {
    setBusy(true);
    try {
      await fn(await selfContained(homepageDoc(c.id)));
    } catch (e) {
      toast(`${what} failed: ${e instanceof Error ? e.message : e}`);
    } finally {
      setBusy(false);
    }
  };
  const copy = (v: string, what = v) => copyText(v).then(() => toast(`Copied ${what}`));
  const [display, body] = c.fonts.split(' / ');

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2 px-6 pb-2 pt-7">
        <div className="seg-group" role="tablist" aria-label="Device">
          <button role="tab" className="seg" aria-selected={device === 'desktop'} data-active={device === 'desktop'} onClick={() => setDevice('desktop')}>
            <Monitor size={13} /> Desktop
          </button>
          <button role="tab" className="seg" aria-selected={device === 'phone'} data-active={device === 'phone'} onClick={() => setDevice('phone')}>
            <Smartphone size={13} /> Phone
          </button>
        </div>
        <span className="flex-1" />
        <a className="btn h-9" href={homepageDoc(c.id)} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={14} /> Open page
        </a>
        <button className="btn h-9" disabled={busy} onClick={() => withDoc('Download', (html) => downloadText(html, `Form-${c.id}.html`))} title="A self-contained HTML file">
          <Download size={14} /> Download HTML
        </button>
        <button className="btn btn-primary h-9" disabled={busy} onClick={() => withDoc('Copy', async (html) => { await copyText(html); toast('Complete homepage HTML copied'); })}>
          <Copy size={14} /> Copy HTML
        </button>
      </div>

      <div className="flex flex-col gap-10 p-6 pt-5">
        {device === 'desktop' ? <ScaledPage key="d" url={homepageDoc(c.id)} width={1200} height={800} /> : <ScaledPage key="p" url={homepageDoc(c.id)} width={390} height={760} max={390} />}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <section className="flex min-w-0 flex-col gap-6 rounded-2xl bg-surface p-6 ring-1 ring-line">
            <div>
              <div className="label-caps mb-4">Palette</div>
              <div className="grid grid-cols-3 gap-3">
                {(['Paper', 'Ink', 'Accent'] as const).map((role, n) => {
                  const hex = c.palette[n];
                  return (
                    <button key={role} className="flex flex-col gap-2 rounded-xl p-2 text-left hover:bg-hover" onClick={() => hex && copy(hex)} title={`Copy ${hex}`}>
                      <span className="block h-16 w-full rounded-lg ring-1 ring-black/10" style={{ background: hex ?? '#fff' }} />
                      <span className="text-[12px] text-muted">{role}</span>
                      <span className="-mt-1.5 font-mono text-[12px]">{hex}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="label-caps mb-4">Typography</div>
              <div className="grid gap-3 md:grid-cols-2">
                {[
                  ['Display', display],
                  ['Body', body ?? display],
                ].map(([role, fam]) => (
                  <button key={role} className="flex flex-col gap-1 rounded-xl p-3 text-left hover:bg-hover" onClick={() => copy(`font-family: '${fam}';`, fam)}>
                    <span className="text-[12px] text-muted">{role}</span>
                    <span className="text-[17px] font-medium">{fam}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="label-caps mb-3">Traits</div>
              <div className="flex flex-wrap gap-1.5">
                {c.traits.map((t) => (
                  <span key={t} className="rounded-md border border-line px-2 py-1 text-[12px]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="flex min-w-0 flex-col gap-5 rounded-2xl bg-surface p-6 ring-1 ring-line">
            <div className="label-caps">{c.edition === 'studio' ? 'Studio edition · individual composition' : 'Foundations · style study'}</div>
            <div className="text-[12.5px] text-muted">
              {s?.name} · {i?.label}
            </div>
            {[
              ['The logic', c.logic],
              ['Composition', c.composition],
              ['Best for', c.edition === 'foundations' ? s?.best : null],
              ['Watch out', c.risk],
            ].map(
              ([l, v]) =>
                v && (
                  <div key={l} className="flex flex-col gap-1.5">
                    <span className="label-caps">{l}</span>
                    <p className="text-[13.5px] leading-relaxed">{v}</p>
                  </div>
                ),
            )}
            {c.reference && (
              <div className="flex flex-col gap-1.5">
                <span className="label-caps">Reference</span>
                <a href={c.reference.url} target="_blank" rel="noopener noreferrer" className="text-[13.5px] font-medium underline decoration-line underline-offset-2 hover:text-accent">
                  {c.reference.label} ↗
                </a>
                <p className="text-[13px] leading-relaxed text-muted">{c.reference.lesson}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
