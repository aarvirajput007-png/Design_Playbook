/**
 * Colour combinations: two quiet colours carry the page, one loud colour does one job.
 * A live hero shows the pairing (with the loud colour switchable off, to see what it buys you),
 * every pairing is checked for contrast, pop and how much of the page the loud colour takes,
 * and the loud colour can be dropped into any Styles kit to see it on real screens.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, Save, Trash2, TriangleAlert, X } from 'lucide-react';
import { KITS, type Kit } from './kits';
import { kitScreens } from './KitScreens';
import { HERO_H, HERO_W } from './KitHero';
import { bestInk, contrast, deltaE, fmt, hueGap, INK_DARK, INK_LIGHT, isHex, oklch, shift } from './colour';
import { copyForFigma, copyText } from '../lib/copy';
import { useToast } from '../lib/toast';

export interface Swatch {
  name: string;
  hex: string;
}
export interface Combo {
  id: string;
  name: string;
  /** [dominant quiet, supporting quiet, loud] */
  colors: [Swatch, Swatch, Swatch];
  /** text on the dominant colour: auto picks whichever reads better */
  ink: 'auto' | 'light' | 'dark';
  headline: string;
  /** the one word the loud colour lands on; empty = the loud colour is only on the CTA */
  word: string;
  source?: 'premium' | 'saved';
  note?: string;
  /** set when this is a repaired version: what changed from the original, and which checks it failed */
  adjusted?: { changes: { name: string; from: string; to: string }[]; failed: string[] };
}

/**
 * Hand-picked pairings, each verified against every check below (see scratchpad/pal.ts in the
 * session that made them). Two quiet colours from one family or one temperature, one loud colour
 * that is the most saturated thing on the page, white text on every saturated loud colour.
 */
export const PREMIUM: Combo[] = [
  { id: "premium-midnight-lime", name: "Midnight · Slate · Electric Lime", colors: [{ name: "Midnight", hex: '#0b1220' }, { name: "Slate", hex: '#1e293b' }, { name: "Electric Lime", hex: '#c6f432' }], ink: 'auto', headline: "Ship faster, sleep better.", word: "Today.", source: 'premium', note: "Dark product sites and dev tools: a near-black and its slate keep it calm; lime is the only thing that glows." },
  { id: "premium-bone-orange", name: "Bone · Espresso · Burnt Orange", colors: [{ name: "Bone", hex: '#f5f1e8' }, { name: "Espresso", hex: '#2b211c' }, { name: "Burnt Orange", hex: '#c2410c' }], ink: 'auto', headline: "Made slowly, built to last.", word: "For good.", source: 'premium', note: "Warm editorial and craft brands: paper and coffee tones, orange only where you want the click." },
  { id: "premium-forest-peach", name: "Forest · Moss · Peach", colors: [{ name: "Forest", hex: '#0f2a1d' }, { name: "Moss", hex: '#1f4d36' }, { name: "Peach", hex: '#ffb38a' }], ink: 'auto', headline: "Money that grows quietly.", word: "Every month.", source: 'premium', note: "Calm fintech and wellness: two greens of the same family; peach is soft but unmissable on them." },
  { id: "premium-navy-amber", name: "Ink Navy · Dusk Blue · Amber", colors: [{ name: "Ink Navy", hex: '#0e1a3a' }, { name: "Dusk Blue", hex: '#2b3a6e' }, { name: "Amber", hex: '#ffb020' }], ink: 'auto', headline: "Markets, made clear.", word: "In seconds.", source: 'premium', note: "Finance and news: serious navy, a muted second blue, amber for the one action. Dusk Blue is deliberately desaturated so Amber stays the loudest." },
  { id: "premium-porcelain-violet", name: "Porcelain · Charcoal · Electric Violet", colors: [{ name: "Porcelain", hex: '#f7f7f5' }, { name: "Charcoal", hex: '#26262b' }, { name: "Electric Violet", hex: '#6d28d9' }], ink: 'auto', headline: "Design it once.", word: "Use it everywhere.", source: 'premium', note: "Clean SaaS: near-white and charcoal do all the structure; violet carries the brand and the CTA." },
  { id: "premium-sapphire-jade", name: "Sapphire · Denim · Neon Jade", colors: [{ name: "Sapphire", hex: '#0b2c8c' }, { name: "Denim", hex: '#24408f' }, { name: "Neon Jade", hex: '#5cffa0' }], ink: 'auto', headline: "Skip the hold music.", word: "Forever.", source: 'premium', note: "The reel’s idea, tuned: the reel’s bright Ocean competed with the jade (pop 0.23); a quieter Denim gives the jade the stage (pop 0.56)." },
  { id: "premium-plum-acid", name: "Plum · Mauve · Acid Yellow", colors: [{ name: "Plum", hex: '#26102e' }, { name: "Mauve", hex: '#46224f' }, { name: "Acid Yellow", hex: '#e8ff4a' }], ink: 'auto', headline: "Turn it up.", word: "Loud.", source: 'premium', note: "Music, events, culture: deep plum tones; acid yellow is the punch." },
  { id: "premium-sand-crimson", name: "Sand · Deep Teal · Crimson", colors: [{ name: "Sand", hex: '#efe8dc' }, { name: "Deep Teal", hex: '#0e4d52' }, { name: "Crimson", hex: '#c8102e' }], ink: 'auto', headline: "Travel further, worry less.", word: "Book now.", source: 'premium', note: "Travel and hospitality: warm sand and deep teal are classic together; crimson is the only hot colour." },
  { id: "premium-obsidian-red", name: "Obsidian · Graphite · Signal Red", colors: [{ name: "Obsidian", hex: '#0d0d0f' }, { name: "Graphite", hex: '#232327' }, { name: "Signal Red", hex: '#d42a22' }], ink: 'auto', headline: "Built for the track.", word: "Go.", source: 'premium', note: "Automotive, sport, luxury: black on black, red deep enough to carry white text." },
  { id: "premium-cream-cobalt", name: "Cream · Ink · Cobalt", colors: [{ name: "Cream", hex: '#f6f1e7' }, { name: "Ink", hex: '#151515' }, { name: "Cobalt", hex: '#2a4bff' }], ink: 'auto', headline: "Read what matters.", word: "Daily.", source: 'premium', note: "Publishing and newsletters: cream and ink like a printed page; cobalt as the single link colour." },
];

/** Text on the loud colour, as designers set it: dark only on light loud colours (lime, yellow, mint, peach), white on the rest. */
export const onLoud = (hex: string) => (oklch(hex).l > 0.72 ? INK_DARK : INK_LIGHT);

const inkFor = (c: Combo) => (c.ink === 'light' ? INK_LIGHT : c.ink === 'dark' ? INK_DARK : bestInk(c.colors[0].hex));

/* ---------- the hero (flex only, so it pastes into Figma as clean auto layout) ---------- */

function Hero({ c, loud, rootRef }: { c: Combo; loud: boolean; rootRef?: (el: HTMLDivElement | null) => void }) {
  const [base, support, accent] = c.colors.map((x) => x.hex);
  const ink = inkFor(c);
  const onSupport = bestInk(support);
  const onAccent = onLoud(accent);
  const cta = loud ? accent : support;
  const onCta = loud ? onAccent : onSupport;
  const display = "'Inter Tight', 'Space Grotesk', system-ui, sans-serif";
  return (
    <div ref={rootRef} style={{ width: HERO_W, height: 720, display: 'flex', flexDirection: 'column', background: base, color: ink, fontFamily: "'DM Sans', system-ui, sans-serif", overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32, padding: '28px 64px' }}>
        <span style={{ fontFamily: display, fontWeight: 800, fontSize: 22, letterSpacing: '-0.02em' }}>northwind</span>
        <span style={{ display: 'flex', gap: 28, fontSize: 15 }}>
          <span>Product</span>
          <span>Customers</span>
          <span>Pricing</span>
        </span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 15 }}>Log in</span>
        <span data-loud={loud || undefined} style={{ background: cta, color: onCta, padding: '10px 18px', borderRadius: 999, fontSize: 15, fontWeight: 600 }}>
          Book a demo
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, padding: '56px 64px 0', flex: 1 }}>
        <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Introducing Northwind AI</span>
        <div style={{ display: 'flex', flexDirection: 'column', fontFamily: display, fontWeight: 700, fontSize: 84, lineHeight: 1, letterSpacing: '-0.035em', maxWidth: 980 }}>
          <span>{c.headline || 'Your headline here'}</span>
          {c.word && (
            <span style={{ display: 'flex' }}>
              <span data-loud={loud || undefined} style={{ color: loud ? accent : ink }}>
                {c.word}
              </span>
            </span>
          )}
        </div>
        <span style={{ fontSize: 19, lineHeight: 1.5, maxWidth: 620 }}>Answers in seconds, any hour. The quiet colours carry the page; one loud colour points at the thing to do.</span>
        <div style={{ display: 'flex', gap: 14, paddingTop: 8 }}>
          <span data-loud={loud || undefined} style={{ background: cta, color: onCta, padding: '16px 26px', borderRadius: 12, fontSize: 17, fontWeight: 700 }}>
            Get started free
          </span>
          <span style={{ border: `1.5px solid ${ink}`, color: ink, padding: '15px 24px', borderRadius: 12, fontSize: 17, fontWeight: 600 }}>See it in action</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, padding: '0 64px 48px' }}>
        {['Answers every call', 'Hands off to a human', 'Live in a day'].map((t, i) => (
          <div key={t} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, background: support, color: onSupport, borderRadius: 16, padding: 22 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 700 }}>
              {t}
              {i === 0 && loud && (
                <span data-loud style={{ background: accent, color: onAccent, borderRadius: 999, padding: '3px 9px', fontSize: 12, fontWeight: 700 }}>
                  New
                </span>
              )}
            </span>
            <span style={{ fontSize: 14, lineHeight: 1.5 }}>Two quiet colours, held steady, so the loud one has room to work.</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Scales a fixed-size canvas to its box width. */
function Fit({ w, h, children }: { w: number; h: number; children: (scale: number) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / w);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-xl ring-1 ring-black/20" style={{ aspectRatio: `${w} / ${h}` }}>
      <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'absolute', inset: 0 }}>{children(scale)}</div>
    </div>
  );
}

/* ---------- checks ---------- */

type Level = 'pass' | 'warn' | 'fail';
interface Result {
  label: string;
  value: string;
  level: Level;
  why: string;
  /** shown, but not counted: guidance rather than a requirement */
  advisory?: boolean;
}

function checks(c: Combo, loudShare: number | null): Result[] {
  const [base, support, accent] = c.colors.map((x) => x.hex);
  const ink = inkFor(c);
  const lvl = (r: number, need: number): Level => (r >= need ? 'pass' : r >= need * 0.8 ? 'warn' : 'fail');
  const out: Result[] = [];
  const h = contrast(ink, base);
  out.push({ label: 'Headline on the main colour', value: fmt(h), level: lvl(h, 3), why: 'Large text needs 3:1 (WCAG 1.4.3).' });
  out.push({ label: 'Body text on the main colour', value: fmt(h), level: lvl(h, 4.5), why: 'Text under 24 px needs 4.5:1. The sub-line and nav are body text.' });
  const s = contrast(bestInk(support), support);
  out.push({ label: 'Text on the supporting colour', value: fmt(s), level: lvl(s, 4.5), why: 'Cards and panels in the second quiet colour carry body text too.' });
  if (c.word) {
    const w = contrast(accent, base);
    out.push({ label: 'Loud word on the main colour', value: fmt(w), level: lvl(w, 3), why: 'The highlighted word is large text: 3:1 minimum.' });
  }
  const l = contrast(onLoud(accent), accent);
  out.push({ label: 'Button label on the loud colour', value: fmt(l), level: lvl(l, 4.5), why: `Label in ${onLoud(accent) === INK_LIGHT ? 'white' : 'near-black'}: white on saturated colours, dark only on light ones (lime, yellow, mint). Black on red reads as a warning, not a brand.` });
  const b = contrast(accent, base);
  out.push({ label: 'Button shape against the main colour', value: fmt(b), level: b >= 3 ? 'pass' : 'warn', advisory: true, why: 'Advisory. WCAG 1.4.11 needs 3:1 only when the shape alone identifies the button; a labelled button is identified by its label. Two vivid colours rarely reach it.' });
  const pop = Math.min(deltaE(accent, base), deltaE(accent, support));
  out.push({ label: 'Does the loud colour pop?', value: `ΔE ${pop.toFixed(2)} · ${Math.round(hueGap(accent, base))}° from the main hue`, level: pop >= 0.25 ? 'pass' : pop >= 0.15 ? 'warn' : 'fail', why: 'Perceptual distance from both quiet colours (OKLab). Under 0.15 it blends in; 0.25+ it stands out.' });
  const [ca, cb, cl] = [oklch(base).c, oklch(support).c, oklch(accent).c];
  out.push({ label: 'Is the loud colour the loudest?', value: `chroma ${cl.toFixed(2)} vs ${Math.max(ca, cb).toFixed(2)}`, level: cl >= Math.max(ca, cb) ? 'pass' : cl >= Math.max(ca, cb) * 0.8 ? 'warn' : 'fail', why: 'If a quiet colour is more saturated than the loud one, they compete for attention.' });
  if (loudShare !== null) out.push({ label: 'How much of the page it takes', value: `${(loudShare * 100).toFixed(1)}%`, level: loudShare <= 0.1 ? 'pass' : loudShare <= 0.15 ? 'warn' : 'fail', why: 'The loud colour works because it’s rare: about 10% or less (the 60-30-10 split).' });
  return out;
}

const LEVEL: Record<Level, { icon: ReactNode; cls: string; word: string }> = {
  pass: { icon: <Check size={13} />, cls: 'text-accent', word: 'Pass' },
  warn: { icon: <TriangleAlert size={13} />, cls: 'text-[#f1c45c]', word: 'Borderline' },
  fail: { icon: <X size={13} />, cls: 'text-[#f28b8b]', word: 'Fails' },
};

/* ---------- repair: the smallest lightness change that makes every check pass ---------- */

const passes = (c: Combo) => checks(c, null).every((r) => r.advisory || r.level === 'pass');
const withHex = (c: Combo, hexes: string[], ink = c.ink): Combo => ({ ...c, ink, colors: c.colors.map((x, i) => ({ ...x, hex: hexes[i] })) as Combo['colors'] });

/** how comfortably it passes: the weakest required check as a multiple of its threshold */
export function score(c: Combo) {
  const [b, s, l] = c.colors.map((x) => x.hex);
  return Math.min(contrast(inkFor(c), b) / 4.5, contrast(bestInk(s), s) / 4.5, c.word ? contrast(l, b) / 3 : 9, contrast(onLoud(l), l) / 4.5, Math.min(deltaE(l, b), deltaE(l, s)) / 0.25, oklch(l).c / Math.max(oklch(b).c, oklch(s).c, 1e-6));
}

/** lighter/darker versions of a colour (and, for quiet colours, slightly less saturated ones), closest first */
function variants(hex: string, quiet: boolean) {
  const out: { hex: string; cost: number }[] = [];
  for (const cs of quiet ? [1, 0.85, 0.7] : [1])
    for (let i = -15; i <= 15; i++) {
      const x = shift(hex, i * 0.02, cs);
      out.push({ hex: x, cost: deltaE(hex, x) });
    }
  return out.sort((a, b) => a.cost - b.cost);
}

const repaired = new Map<string, Combo | null>();
/**
 * The combo itself if it passes; otherwise the version that passes with the least visible change
 * (hues kept; lightness, a little quiet-colour chroma, or the text colour may change), or null.
 */
export function repair(c: Combo): Combo | null {
  if (passes(c)) return c;
  const key = c.colors.map((x) => x.hex).join() + c.ink + c.word;
  if (repaired.has(key)) return repaired.get(key)!;
  const [b0, s0, l0] = c.colors.map((x) => x.hex);
  const inks: Combo['ink'][] = c.ink === 'auto' ? ['auto'] : [c.ink, c.ink === 'light' ? 'dark' : 'light'];
  const louds = variants(l0, false);
  let best: { hexes: string[]; ink: Combo['ink']; cost: number } | null = null;
  for (const ink of inks) {
    const inkOn = (x: string) => (ink === 'light' ? INK_LIGHT : ink === 'dark' ? INK_DARK : bestInk(x));
    const bases = variants(b0, true).filter((v) => contrast(inkOn(v.hex), v.hex) >= 4.5).slice(0, 8);
    const sups = variants(s0, true).filter((v) => contrast(bestInk(v.hex), v.hex) >= 4.5).slice(0, 8);
    const penalty = ink === c.ink ? 0 : 0.12; // changing white text to dark is a bigger change to the look
    for (const b of bases)
      for (const sp of sups)
        for (const l of louds) {
          const cost = b.cost + sp.cost + 1.5 * l.cost + penalty;
          if (best && cost >= best.cost) break;
          if (passes(withHex(c, [b.hex, sp.hex, l.hex], ink))) {
            best = { hexes: [b.hex, sp.hex, l.hex], ink, cost };
            break;
          }
        }
  }
  const out: Combo | null = best
    ? {
        ...withHex(c, best.hexes, best.ink),
        adjusted: {
          changes: [
            ...c.colors.flatMap((x, i) => (deltaE(x.hex, best!.hexes[i]) < 0.005 ? [] : [{ name: x.name, from: x.hex, to: best!.hexes[i] }])),
            ...(best.ink !== c.ink ? [{ name: 'Text on the main colour', from: c.ink === 'light' ? INK_LIGHT : INK_DARK, to: best.ink === 'light' ? INK_LIGHT : INK_DARK }] : []),
          ],
          failed: checks(c, null)
            .filter((r) => !r.advisory && r.level !== 'pass')
            .map((r) => r.label),
        },
      }
    : null;
  repaired.set(key, out);
  return out;
}

/* ---------- page ---------- */

const uid = () => `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export function Combos({ query = '' }: { query?: string }) {
  const toast = useToast();
  const [saved, setSaved] = useState<Combo[]>([]);
  const [c, setC] = useState<Combo>(PREMIUM[0]);
  const [loud, setLoud] = useState(true);
  const [share, setShare] = useState<number | null>(null);
  const hero = useRef<{ el: HTMLDivElement | null; scale: number }>({ el: null, scale: 1 });
  useEffect(() => {
    fetch('/api/combos')
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Combo[]) => setSaved(d.map((x) => ({ ...x, source: 'saved' as const }))))
      .catch(() => {});
  }, []);
  // measure how much of the hero the loud colour actually covers
  useLayoutEffect(() => {
    const root = hero.current.el;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const area = [...root.querySelectorAll<HTMLElement>('[data-loud]')].reduce((n, el) => {
      const b = el.getBoundingClientRect();
      return n + b.width * b.height;
    }, 0);
    setShare(loud ? area / (r.width * r.height) : null);
  });
  const results = useMemo(() => checks(c, share), [c, share]);
  const fails = results.filter((r) => !r.advisory && r.level === 'fail').length;
  const warns = results.filter((r) => !r.advisory && r.level === 'warn').length;
  const edit = (i: 0 | 1 | 2, patch: Partial<Swatch>) => {
    const colors = c.colors.map((x, k) => (k === i ? { ...x, ...patch } : x)) as Combo['colors'];
    setC({ ...c, colors, adjusted: undefined, source: c.source === 'saved' ? 'saved' : undefined, id: c.source === 'saved' ? c.id : c.id.startsWith('c-') ? c.id : uid() });
  };
  const persist = async (list: Combo[]) => {
    const r = await fetch('/api/combos', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(list.map(({ source: _s, note: _n, ...x }) => x)) });
    if (!r.ok) throw new Error();
    setSaved(((await r.json()) as Combo[]).map((x) => ({ ...x, source: 'saved' as const })));
  };
  const save = async () => {
    const mine: Combo = { ...c, id: c.source === 'saved' ? c.id : uid(), source: 'saved' };
    try {
      await persist([mine, ...saved.filter((x) => x.id !== mine.id)]);
      setC(mine);
      toast(`Saved ${mine.name}`);
    } catch {
      toast('Couldn’t save. Is the Form API running?');
    }
  };
  const remove = async (id: string) => {
    try {
      await persist(saved.filter((x) => x.id !== id));
      if (c.id === id) setC(PREMIUM[0]);
    } catch {
      toast('Couldn’t delete.');
    }
  };
  const pick = (x: Combo) => {
    setC(x);
    setLoud(true);
  };
  const css = `:root {\n  --quiet-1: ${c.colors[0].hex}; /* ${c.colors[0].name}: main surface */\n  --quiet-2: ${c.colors[1].hex}; /* ${c.colors[1].name}: panels, cards */\n  --loud: ${c.colors[2].hex}; /* ${c.colors[2].name}: one job only */\n  --on-quiet-1: ${inkFor(c)};\n  --on-quiet-2: ${bestInk(c.colors[1].hex)};\n  --on-loud: ${onLoud(c.colors[2].hex)};\n}`;
  const q = query.trim().toLowerCase();
  const match = (x: Combo) => !q || [x.name, ...x.colors.flatMap((k) => [k.name, k.hex])].join(' ').toLowerCase().includes(q);
  const kind = c.source === 'premium' ? 'Premium pairing' : c.source === 'saved' ? 'Saved' : 'Unsaved edit';

  return (
    <div className="grid gap-8 p-6 xl:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-6 xl:sticky xl:top-6 xl:max-h-[calc(100vh-48px)] xl:self-start xl:overflow-y-auto xl:pr-1 [scrollbar-width:thin]">
        <p className="rounded-xl border border-line bg-surface px-3 py-2.5 text-[12px] leading-relaxed text-muted">
          A short, hand-picked set. Every pairing passes every check, with white text on every saturated loud colour.
        </p>
        <Group title="Premium pairings" items={PREMIUM.filter(match)} on={c.id} pick={pick} />
        <Group title="Saved" items={saved.filter(match)} on={c.id} pick={pick} onDelete={remove} empty={q ? 'No saved pairing matches.' : 'Edit any pairing, then save it here.'} />
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="label-caps">{kind}</span>
              <input
                className="-mx-1 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 font-display text-[28px] font-medium leading-tight tracking-[-0.025em] outline-none transition-colors hover:border-line focus:border-accent/60"
                value={c.name}
                onChange={(e) => setC({ ...c, name: e.target.value })}
                aria-label="Combination name"
              />
            </div>
            <div className="flex shrink-0 items-center gap-2 pt-5">
              <button className="btn whitespace-nowrap" onClick={async () => (await copyText(css), toast('CSS variables copied'))}>
                <Copy size={14} /> Copy CSS
              </button>
              <button
                className="btn whitespace-nowrap"
                onClick={async () => {
                  const { el, scale } = hero.current;
                  if (!el) return;
                  await copyForFigma(el, scale, `${c.name} · hero`, 'web');
                  toast('Copied · press ⌘V in Figma to paste with auto layout');
                }}
              >
                Copy to Figma
              </button>
              <button className="btn btn-primary whitespace-nowrap" onClick={save}>
                <Save size={14} /> {c.source === 'saved' ? 'Save changes' : 'Save'}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {c.colors.map((k, i) => (
              <span key={i} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-[12px]" title={i === 2 ? 'Loud: one job only' : 'Quiet: carries the page'}>
                <span className="size-5 rounded-full ring-1 ring-white/15" style={{ background: k.hex }} />
                <span className="whitespace-nowrap">{k.name}</span>
                <span className="font-mono text-[11px] uppercase text-muted">{k.hex}</span>
              </span>
            ))}
          </div>
        </header>

        <section className="flex flex-col gap-2.5">
          <div className="relative">
            <Fit w={HERO_W} h={720}>{(scale) => <Hero c={c} loud={loud} rootRef={(el) => (hero.current = { el, scale })} />}</Fit>
          </div>
          {/* the reel's before/after */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="seg-group" role="radiogroup" aria-label="Loud colour">
              {[true, false].map((on) => (
                <button key={String(on)} role="radio" aria-checked={loud === on} data-active={loud === on} className="seg whitespace-nowrap" onClick={() => setLoud(on)}>
                  <span className="size-2.5 rounded-full ring-1 ring-white/30" style={{ background: on ? c.colors[2].hex : c.colors[1].hex }} />
                  {on ? 'With the loud colour' : 'Quiet colours only'}
                </button>
              ))}
            </div>
            <span className="text-[12.5px] tabular-nums text-muted">{share !== null ? `The loud colour covers ${(share * 100).toFixed(1)}% of the page` : 'The loud colour is off: see what the page loses'}</span>
          </div>
          {c.note && <p className="text-[12.5px] leading-relaxed text-muted">{c.note}</p>}
          <FixNote c={c} onUse={(x) => setC(x)} />
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
            <span className="label-caps">The three colours</span>
            {(['Main · quiet', 'Support · quiet', 'Loud · one job'] as const).map((role, i) => (
              <SwatchEdit key={role} role={role} s={c.colors[i]} onChange={(p) => edit(i as 0 | 1 | 2, p)} />
            ))}
            <div className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-medium">Text on the main colour</span>
              <div className="seg-group self-start" role="radiogroup" aria-label="Text on the main colour">
                {(['auto', 'light', 'dark'] as const).map((k) => (
                  <button key={k} role="radio" aria-checked={c.ink === k} data-active={c.ink === k} className="seg capitalize" onClick={() => setC({ ...c, ink: k })}>
                    {k === 'auto' ? 'Best' : k === 'light' ? 'White' : 'Dark'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
                Headline
                <input className="field" value={c.headline} onChange={(e) => setC({ ...c, headline: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
                <span className="flex items-baseline justify-between gap-2">
                  Loud word <span className="text-[11.5px] font-normal text-muted">Optional</span>
                </span>
                <input className="field" value={c.word} onChange={(e) => setC({ ...c, word: e.target.value })} placeholder="Leave empty: loud colour on the CTA only" />
              </label>
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-3">
              <span className="label-caps">Does it work?</span>
              <Verdict fails={fails} warns={warns} className="ml-auto" />
            </div>
            <ul className="flex flex-col divide-y divide-line">
              {results.map((r) => (
                <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 py-2.5">
                  <span className="text-[13px]">{r.label}</span>
                  <span className={`flex items-center justify-end gap-1.5 text-[12.5px] font-medium ${r.advisory && r.level !== 'pass' ? 'text-muted' : LEVEL[r.level].cls}`}>
                    {r.advisory && r.level !== 'pass' ? 'Advisory' : <>{LEVEL[r.level].icon}{LEVEL[r.level].word}</>}
                  </span>
                  <span className="text-[11.5px] leading-relaxed text-muted">{r.why}</span>
                  <span className="text-right font-mono text-[11.5px] tabular-nums text-[#c9d0c8]">{r.value}</span>
                </li>
              ))}
            </ul>
            {!loud && <p className="text-[12px] text-muted">Switch the loud colour back on to measure how much of the page it takes.</p>}
          </section>
        </div>

        <KitTry c={c} />
      </div>
    </div>
  );
}

/** What the repair changed, or, for a pairing that fails, the fixed version to use instead. */
function FixNote({ c, onUse }: { c: Combo; onUse: (c: Combo) => void }) {
  if (c.adjusted)
    return (
      <div className="flex flex-col gap-2 rounded-xl border border-[#42523b] bg-[#1a201b] p-4">
        <span className="text-[13px] font-medium">Adjusted so every check passes</span>
        <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">The original failed: {c.adjusted.failed.join(' · ')}.</span>
        <ul className="flex flex-wrap gap-2">
          {c.adjusted.changes.map((k) => (
            <li key={k.name} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-[12px]">
              <span className="size-4 rounded-full" style={{ background: k.from }} />
              <span className="font-mono text-[11px] uppercase text-muted line-through">{k.from}</span>
              <span className="text-muted">→</span>
              <span className="size-4 rounded-full" style={{ background: k.to }} />
              <span className="font-mono text-[11px] uppercase">{k.to}</span>
              <span>{k.name}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  if (passes(c)) return null;
  const fixed = repair(c);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#5c4a22] bg-[#2a2416] p-4">
      <TriangleAlert size={16} className="shrink-0 text-[#f1c45c]" />
      <span className="min-w-0 flex-1 text-[13px] leading-relaxed">
        {fixed ? 'This pairing doesn’t fully work yet. The nearest version that passes keeps your hues and only adjusts lightness.' : 'No lightness change makes this pass. The loud colour is too close to a quiet one; try a different hue.'}
      </span>
      {fixed && (
        <button className="btn btn-primary" onClick={() => onUse(fixed)}>
          Use the fixed version
        </button>
      )}
    </div>
  );
}

function Verdict({ fails, warns, className = '', plain }: { fails: number; warns: number; className?: string; plain?: boolean }) {
  const [box, ink, text] = fails ? ['border-[#6b2b2b] bg-[#2a1818]', 'text-[#f2a3a3]', `${fails} check${fails > 1 ? 's' : ''} fail`] : warns ? ['border-[#5c4a22] bg-[#2a2416]', 'text-[#f1c45c]', `${warns} borderline`] : ['border-[#42523b] bg-[#1c231d]', 'text-accent', 'All checks pass'];
  const icon = fails ? <X size={11} /> : warns ? <TriangleAlert size={11} /> : <Check size={11} />;
  if (plain)
    return (
      <span className={`inline-flex items-center gap-1 text-[11px] ${ink} ${className}`}>
        {icon}
        {text}
      </span>
    );
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] font-medium ${box} ${ink} ${className}`}>
      {icon}
      {text}
    </span>
  );
}

/** A group of pairings: each card shows the 60 / 30 / 10 split and whether it works. */
function Group({ title, items, on, pick, onDelete, empty, foot }: { title: string; items: Combo[]; on: string; pick: (c: Combo) => void; onDelete?: (id: string) => void; empty?: string; foot?: string }) {
  if (!items.length && !empty) return null;
  return (
    <div className="flex flex-col gap-2">
      <span className="flex items-baseline justify-between px-0.5">
        <span className="label-caps">{title}</span>
        <span className="font-mono text-[11px] text-muted">{items.length}</span>
      </span>
      {items.length === 0 && empty && <p className="rounded-xl border border-dashed border-line px-3 py-3 text-[12px] text-muted">{empty}</p>}
      <ul className="flex flex-col gap-1.5">
        {items.map((x) => {
          const r = checks(x, null).filter((k) => !k.advisory);
          const f = r.filter((k) => k.level === 'fail').length;
          const w = r.filter((k) => k.level === 'warn').length;
          const active = on === x.id;
          return (
            <li key={x.id} className="group relative">
              <button onClick={() => pick(x)} aria-current={active} className={`flex w-full flex-col gap-2 rounded-xl border p-2 text-left transition-colors ${active ? 'border-accent/55 bg-[#1c231d]' : 'border-line bg-surface hover:border-[#3f4848] hover:bg-[#1f2425]'}`}>
                <span className="flex h-9 w-full overflow-hidden rounded-lg ring-1 ring-white/10" aria-hidden>
                  <span style={{ flex: 6, background: x.colors[0].hex }} />
                  <span style={{ flex: 3, background: x.colors[1].hex }} />
                  <span style={{ flex: 1, background: x.colors[2].hex }} />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5 px-0.5">
                  <span className="truncate text-[12.5px]" title={x.name}>
                    {x.name}
                  </span>
                  <Verdict fails={f} warns={w} plain />
                  {x.adjusted && <span className="truncate text-[11px] text-muted">Adjusted: {x.adjusted.changes.map((k) => k.name).join(', ')}</span>}
                </span>
              </button>
              {onDelete && (
                <button className="icon-btn absolute right-3 top-3 size-7 bg-[#121617d9] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100" onClick={() => onDelete(x.id)} aria-label={`Delete ${x.name}`}>
                  <Trash2 size={13} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {foot && <p className="px-0.5 text-[11.5px] leading-relaxed text-muted">{foot}</p>}
    </div>
  );
}

function SwatchEdit({ role, s, onChange }: { role: string; s: Swatch; onChange: (p: Partial<Swatch>) => void }) {
  const [hex, setHex] = useState(s.hex);
  useEffect(() => setHex(s.hex), [s.hex]);
  return (
    <div className="flex items-center gap-3">
      <label className="relative size-11 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-white/15" style={{ background: s.hex }}>
        <input type="color" className="absolute inset-0 cursor-pointer opacity-0" value={s.hex.length === 7 ? s.hex : '#000000'} onChange={(e) => onChange({ hex: e.target.value })} aria-label={`${role} colour`} />
      </label>
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_96px] gap-2">
        <span className="col-span-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{role}</span>
        <input className="field h-8" value={s.name} onChange={(e) => onChange({ name: e.target.value })} aria-label={`${role} name`} />
        <input
          className="field h-8 font-mono text-[12px]"
          value={hex}
          onChange={(e) => {
            setHex(e.target.value);
            const v = e.target.value.trim();
            if (isHex(v) && v.length === 7) onChange({ hex: v.toLowerCase() });
          }}
          aria-label={`${role} hex`}
          aria-invalid={!isHex(hex)}
        />
      </div>
    </div>
  );
}

/* ---------- try it on a kit ---------- */

function KitTry({ c }: { c: Combo }) {
  const [kitId, setKitId] = useState('moneycontrol');
  const [slot, setSlot] = useState<'primary' | 'accent'>('primary');
  const [idx, setIdx] = useState(0);
  const kit = KITS.find((k) => k.id === kitId) ?? KITS[0];
  const loud = c.colors[2].hex;
  const swapped: Kit = useMemo(
    () => ({ ...kit, colors: { ...kit.colors, ...(slot === 'primary' ? { primary: loud, onPrimary: onLoud(loud) } : { accent: loud }) } }),
    [kit, slot, loud],
  );
  const screens = useMemo(() => kitScreens(kit), [kit]);
  const swappedScreens = useMemo(() => kitScreens(swapped), [swapped]);
  const i = Math.min(idx, screens.length - 1);
  const label = contrast(onLoud(loud), loud);
  const edge = contrast(loud, kit.colors.bg);
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="label-caps">Try the loud colour on a kit</span>
        <select className="field h-8 w-auto" value={kitId} onChange={(e) => (setKitId(e.target.value), setIdx(0))} aria-label="Kit">
          {KITS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <div className="seg-group" role="radiogroup" aria-label="Where the loud colour goes">
          <button role="radio" aria-checked={slot === 'primary'} data-active={slot === 'primary'} className="seg" onClick={() => setSlot('primary')}>
            On the CTA (primary)
          </button>
          <button role="radio" aria-checked={slot === 'accent'} data-active={slot === 'accent'} className="seg" onClick={() => setSlot('accent')}>
            As the accent
          </button>
        </div>
        <select className="field h-8 w-auto" value={i} onChange={(e) => setIdx(Number(e.target.value))} aria-label="Screen">
          {screens.map((s, k) => (
            <option key={s.id} value={k}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <figure className="flex flex-col gap-2">
          <Fit w={HERO_W} h={HERO_H}>{() => screens[i].C({ k: kit })}</Fit>
          <figcaption className="text-[12px] text-muted">{kit.name} today</figcaption>
        </figure>
        <figure className="flex flex-col gap-2">
          <Fit w={HERO_W} h={HERO_H}>{() => swappedScreens[i].C({ k: swapped })}</Fit>
          <figcaption className="text-[12px] text-muted">
            With {c.colors[2].name} {slot === 'primary' ? 'on the CTA' : 'as the accent'} · label {fmt(label)}
            {label < 4.5 && <span className="text-[#f28b8b]"> (fails 4.5:1)</span>} · against the page {fmt(edge)}
            {edge < 3 && <span className="text-[#f28b8b]"> (fails 3:1)</span>}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

