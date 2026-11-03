/**
 * Iris: why designs work. Start from what the design has to do (an operation), walk down to the
 * domain and the named technique, and see real work that uses it. Every technique links to the law
 * behind it in Guidelines. Route: #/iris[/<operation>[/<technique>]].
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as I from 'lucide-react';
import { ArrowUpRight, X } from 'lucide-react';
import { DOMAINS, OPERATIONS, TECHNIQUES, type DomainId, type OperationId, type Technique } from '../iris/taxonomy';
import { api } from '../lib/api';
import type { PatternRef } from '../types';
import type { Project } from '../studio/types';
import { PREMIUM } from '../styles/Combos';
import { ReferenceLibrary } from '../iris/Library';

const ICON: Record<string, keyof typeof I> = {
  'loud-accent': 'Zap', 'colour-blocking': 'Square', 'status-colour': 'CircleAlert', 'scale-contrast': 'Maximize2', isolation: 'Dot', elevation: 'Layers', 'motion-signal': 'Activity',
  proximity: 'GripHorizontal', 'common-region': 'PanelTop', similarity: 'Copy', alignment: 'AlignLeft', dividers: 'SeparatorHorizontal', chunking: 'Grid3x3',
  'size-hierarchy': 'Heading', 'one-primary': 'MousePointerClick', 'reading-path': 'Route', 'progressive-disclosure': 'ChevronsDown', 'step-indicator': 'ListOrdered', 'first-last': 'ArrowLeftRight', 'peak-end': 'Flag',
  'familiar-convention': 'Repeat', signifier: 'Hand', peek: 'GalleryHorizontal', 'smart-default': 'Wand2', 'instant-feedback': 'Timer', 'empty-guidance': 'Inbox', 'aesthetic-trust': 'Sparkles',
};
/** the map's chips are short; the inspector uses the full domain names */
const SHORT: Record<DomainId, string> = { colour: 'Colour', scale: 'Scale', space: 'Space', time: 'Motion', content: 'Content', convention: 'Convention' };
const OP_ICON: Record<OperationId, keyof typeof I> = { differentiate: 'Contrast', group: 'Boxes', sequence: 'MoveRight', infer: 'Lightbulb' };
function Glyph({ name, size = 16, className = '' }: { name: keyof typeof I; size?: number; className?: string }) {
  const C = I[name] as I.LucideIcon;
  return <C size={size} className={className} />;
}
const opOf = (id: OperationId) => OPERATIONS.find((o) => o.id === id)!;

/* ---------- examples: verified Seen-in references, premium pairings, Studio decisions ---------- */

interface Example {
  key: string;
  title: string;
  by: string;
  href: string;
  external: boolean;
  image?: string;
  swatch?: string[];
  techniques: string[];
  kind: 'Reference' | 'Colour pairing' | 'Studio decision';
}

function useExamples(): Example[] {
  const [refs, setRefs] = useState<Record<string, PatternRef[]>>({});
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    api.refs().then(setRefs).catch(() => {});
    api.projects().then(setProjects).catch(() => {});
  }, []);
  return useMemo(() => {
    const byUrl = new Map<string, Example>();
    for (const t of TECHNIQUES)
      for (const c of t.components)
        for (const r of (refs[c] ?? []).filter((x) => x.image)) {
          const e = byUrl.get(r.url) ?? { key: r.url, title: r.title, by: r.brand, href: r.url, external: true, image: r.image, techniques: [], kind: 'Reference' as const };
          if (!e.techniques.includes(t.id)) e.techniques.push(t.id);
          byUrl.set(r.url, e);
        }
    const out = [...byUrl.values()];
    for (const c of PREMIUM) out.push({ key: c.id, title: c.name, by: 'Premium pairing', href: '#/styles/combinations', external: false, swatch: c.colors.map((x) => x.hex), techniques: ['loud-accent', 'colour-blocking'], kind: 'Colour pairing' });
    for (const p of projects)
      for (const d of p.story?.decisions ?? []) {
        const laws = d.backing.filter((b) => b.kind === 'law' || b.kind === 'guideline').map((b) => b.ref);
        const ts = TECHNIQUES.filter((t) => t.law && laws.includes(t.law.ref)).map((t) => t.id);
        if (ts.length) out.push({ key: `${p.id}-${d.id}`, title: d.choice, by: `Studio · ${p.title}`, href: `#/studio/${p.id}/storyboard`, external: false, techniques: ts, kind: 'Studio decision' });
      }
    return out;
  }, [refs, projects]);
}

/* ---------- route ---------- */

function readRoute(): { op?: OperationId; tech?: string; library?: boolean } {
  const [, op, tech] = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (op === 'library') return { library: true };
  return { op: OPERATIONS.some((o) => o.id === op) ? (op as OperationId) : undefined, tech: TECHNIQUES.some((t) => t.id === tech) ? tech : undefined };
}
const go = (op?: OperationId, tech?: string) => {
  window.location.hash = ['/iris', op, op && tech].filter(Boolean).join('/');
};

/* ---------- page ---------- */

export function Iris() {
  const [route, setRoute] = useState(readRoute);
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const examples = useExamples();
  const tech = TECHNIQUES.find((t) => t.id === route.tech);
  const op = route.op;
  const shown = examples.filter((e) => (tech ? e.techniques.includes(tech.id) : op ? e.techniques.some((id) => TECHNIQUES.find((t) => t.id === id)?.op === op) : true));
  const count = (t: Technique) => examples.filter((e) => e.techniques.includes(t.id)).length;

  const tabs = (
    <div className="seg-group self-start" role="tablist" aria-label="Iris view">
      <button role="tab" aria-selected={!route.library} data-active={!route.library} className="seg" onClick={() => go()}>
        Map
      </button>
      <button role="tab" aria-selected={!!route.library} data-active={!!route.library} className="seg" onClick={() => (window.location.hash = '/iris/library')}>
        Reference library
      </button>
    </div>
  );
  if (route.library)
    return (
      <div className="flex flex-col gap-6 px-6 pb-16 pt-2">
        {tabs}
        <ReferenceLibrary />
      </div>
    );
  return (
    <div className="flex flex-col gap-6 px-6 pb-16 pt-2">
      {tabs}
      <section className="flex flex-col gap-3">
        <span className="label-caps">Start from the brief: what does the design have to do?</span>
        <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2">
          {OPERATIONS.map((o) => {
            const on = op === o.id;
            return (
              <button key={o.id} onClick={() => go(on ? undefined : o.id)} aria-pressed={on} className="group flex flex-col gap-2 rounded-2xl border p-4 text-left transition-colors" style={{ borderColor: on ? o.colour : 'var(--color-line)', background: on ? `${o.colour}14` : 'var(--color-surface)' }}>
                <span className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-full border" style={{ borderColor: o.colour, color: o.colour }}>
                    <Glyph name={OP_ICON[o.id]} size={15} />
                  </span>
                  <span className="font-display text-[18px] font-medium tracking-[-0.01em]">{o.name}</span>
                  <span className="ml-auto font-mono text-[11px] text-muted">{TECHNIQUES.filter((t) => t.op === o.id).length}</span>
                </span>
                <span className="text-[12.5px] leading-relaxed text-muted group-hover:text-[#c9d0c8]">{o.question}</span>
              </button>
            );
          })}
        </div>
      </section>

      <TreeMap op={op} tech={tech?.id} hover={hover} setHover={setHover} count={count} />

      <section className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Inspector op={op} tech={tech} examples={shown.length} />
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline gap-3">
            <span className="label-caps">04 Execution</span>
            <span className="text-[12.5px] text-muted">
              {shown.length} example{shown.length === 1 ? '' : 's'}
              {tech ? ` of ${tech.name}` : op ? ` that ${opOf(op).name.toLowerCase()}` : ', all techniques'}
            </span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
            {shown.slice(0, 60).map((e) => (
              <ExampleCard key={e.key} e={e} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------- the map: operation → domain → technique ---------- */

function TreeMap({ op, tech, hover, setHover, count }: { op?: OperationId; tech?: string; hover: string | null; setHover: (s: string | null) => void; count: (t: Technique) => number }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(1100);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // never so narrow that 20 domain chips or 27 techniques collide: scroll sideways instead
    const fit = () => setW(Math.max(1160, el.clientWidth));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // layout
  const H = 520;
  const pad = 40;
  const opX = (i: number) => pad + ((w - pad * 2) * (i + 0.5)) / OPERATIONS.length;
  const chips = OPERATIONS.flatMap((o) => [...new Set(TECHNIQUES.filter((t) => t.op === o.id).map((t) => t.domain))].map((d) => ({ op: o.id, d })));
  const chipX = (i: number) => pad + ((w - pad * 2) * (i + 0.5)) / chips.length;
  const techs = OPERATIONS.flatMap((o) => chips.filter((c) => c.op === o.id).flatMap((c) => TECHNIQUES.filter((t) => t.op === o.id && t.domain === c.d)));
  const techX = (i: number) => pad + ((w - pad * 2) * (i + 0.5)) / techs.length;
  const Y = { op: 64, chip: 196, t0: 330, t1: 420 };
  const techY = (i: number) => (i % 2 ? Y.t1 : Y.t0);
  const focus = hover ?? tech;
  const focusT = TECHNIQUES.find((t) => t.id === focus);
  const lit = (o: OperationId, d?: DomainId, t?: string) => {
    if (focusT) return o === focusT.op && (d === undefined || d === focusT.domain) && (t === undefined || t === focusT.id);
    if (op) return o === op;
    return true;
  };
  const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`;
  const anyFocus = !!(focusT || op);
  return (
    <div ref={box} className="relative overflow-x-auto rounded-2xl border border-line bg-[#111516]" style={{ backgroundImage: 'radial-gradient(#ffffff0d 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
      <div className="relative" style={{ width: w, height: H }}>
        <span className="absolute left-4 top-3 font-mono text-[10px] tracking-[0.14em] text-muted">01 OPERATION</span>
        <span className="absolute left-4 font-mono text-[10px] tracking-[0.14em] text-muted" style={{ top: Y.chip - 34 }}>
          02 DOMAIN
        </span>
        <span className="absolute left-4 font-mono text-[10px] tracking-[0.14em] text-muted" style={{ top: Y.t0 - 44 }}>
          03 TECHNIQUE
        </span>
        <svg width={w} height={H} className="absolute inset-0" aria-hidden>
          {chips.map((c, i) => {
            const o = opOf(c.op);
            const on = lit(c.op, c.d);
            return <path key={`oc${i}`} d={curve(opX(OPERATIONS.indexOf(o)), Y.op + 30, chipX(i), Y.chip - 12)} fill="none" stroke={o.colour} strokeWidth={on && anyFocus ? 1.8 : 1} opacity={on ? (anyFocus ? 0.95 : 0.45) : 0.08} />;
          })}
          {techs.map((t, i) => {
            const ci = chips.findIndex((c) => c.op === t.op && c.d === t.domain);
            const on = lit(t.op, t.domain, t.id);
            return <path key={`ct${t.id}`} d={curve(chipX(ci), Y.chip + 12, techX(i), techY(i) - 20)} fill="none" stroke={opOf(t.op).colour} strokeWidth={on && anyFocus ? 1.8 : 1} strokeDasharray={on && anyFocus ? undefined : '3 4'} opacity={on ? (anyFocus ? 0.95 : 0.4) : 0.07} />;
          })}
        </svg>
        {OPERATIONS.map((o, i) => {
          const on = lit(o.id);
          return (
            <button key={o.id} onClick={() => go(op === o.id && !tech ? undefined : o.id)} className="absolute flex -translate-x-1/2 flex-col items-center gap-1 transition-opacity" style={{ left: opX(i), top: Y.op - 30, opacity: on ? 1 : 0.3 }} aria-label={`${o.name}: ${o.question}`}>
              <span className="grid size-[60px] place-items-center rounded-full border-2 bg-[#111516]" style={{ borderColor: o.colour, color: o.colour, boxShadow: op === o.id ? `0 0 0 6px ${o.colour}22` : undefined }}>
                <Glyph name={OP_ICON[o.id]} size={20} />
              </span>
              <span className="font-display text-[14px] font-medium">{o.name}</span>
            </button>
          );
        })}
        {chips.map((c, i) => {
          const o = opOf(c.op);
          const on = lit(c.op, c.d);
          return (
            <span key={`c${i}`} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border bg-[#111516] px-1.5 py-[2px] text-[10px] transition-opacity" style={{ left: chipX(i), top: Y.chip, borderColor: `${o.colour}99`, color: on ? '#e6ebe5' : '#6b7574', opacity: on ? 1 : 0.35 }}>
              {SHORT[c.d]}
            </span>
          );
        })}
        {techs.map((t, i) => {
          const o = opOf(t.op);
          const on = lit(t.op, t.domain, t.id);
          const sel = tech === t.id;
          return (
            <button
              key={t.id}
              onClick={() => go(t.op, sel ? undefined : t.id)}
              onMouseEnter={() => setHover(t.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(t.id)}
              onBlur={() => setHover(null)}
              className="absolute flex w-[84px] -translate-x-1/2 flex-col items-center gap-1.5 transition-opacity"
              style={{ left: techX(i), top: techY(i) - 20, opacity: on ? 1 : 0.28 }}
              aria-pressed={sel}
              aria-label={`${t.name}: ${t.def}`}
            >
              <span className="grid size-10 place-items-center rounded-full border bg-[#161b1c]" style={{ borderColor: sel || hover === t.id ? o.colour : '#3a4242', color: sel || hover === t.id ? o.colour : '#c9d0c8', boxShadow: sel ? `0 0 0 5px ${o.colour}26` : undefined }}>
                <Glyph name={ICON[t.id] ?? 'Dot'} size={16} />
              </span>
              <span className="text-center text-[10.5px] leading-tight text-[#c9d0c8]">{t.name}</span>
              <span className="font-mono text-[9.5px] text-muted">{count(t)}</span>
            </button>
          );
        })}
        {anyFocus && (
          <button onClick={() => go()} className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-line bg-[#151a1b] px-2.5 py-1 text-[11.5px] text-muted hover:text-ink">
            <X size={12} /> Show everything
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- inspector: the breadcrumb, the definition, the law ---------- */

function Inspector({ op, tech, examples }: { op?: OperationId; tech?: Technique; examples: number }) {
  const o = tech ? opOf(tech.op) : op ? opOf(op) : null;
  const Row = ({ n, label, value, icon, colour }: { n: string; label: string; value: ReactNode; icon: ReactNode; colour?: string }) => (
    <li className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full border" style={{ borderColor: colour ?? 'var(--color-line)', color: colour ?? 'var(--color-muted)' }}>
        {icon}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-mono text-[10px] tracking-[0.14em]" style={{ color: colour ?? 'var(--color-muted)' }}>
          {n} {label}
        </span>
        <span className="truncate text-[15px] font-medium">{value}</span>
      </span>
    </li>
  );
  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 xl:sticky xl:top-6">
      <ol className="flex flex-col gap-3">
        <Row n="01" label="OPERATION" value={o ? o.name : 'Pick what the design has to do'} colour={o?.colour} icon={o ? <Glyph name={OP_ICON[o.id]} size={15} /> : <Glyph name="Eye" size={15} />} />
        <Row n="02" label="DOMAIN" value={tech ? DOMAINS[tech.domain] : '—'} colour={tech ? o?.colour : undefined} icon={<Glyph name="Shapes" size={15} />} />
        <Row n="03" label="TECHNIQUE" value={tech ? tech.name : '—'} colour={tech ? o?.colour : undefined} icon={tech ? <Glyph name={ICON[tech.id] ?? 'Dot'} size={15} /> : <Glyph name="Dot" size={15} />} />
        <Row n="04" label="EXECUTION" value={<span className="italic">{examples} recorded example{examples === 1 ? '' : 's'}</span>} icon={<Glyph name="Images" size={15} />} />
      </ol>
      {tech ? (
        <div className="flex flex-col gap-3 border-t border-line pt-4">
          <p className="text-[13.5px] leading-relaxed">{tech.def}</p>
          <p className="text-[12.5px] leading-relaxed text-[#c9d0c8]">
            <span className="text-muted">When to use it: </span>
            {tech.use}
          </p>
          {tech.law && (
            <a href={`#/guidelines/${tech.law.ref}`} className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#4b4070] bg-[#221e33] px-2.5 py-1 text-[12.5px] text-[#cfc3f7] transition-colors hover:border-[#6d5ea3]">
              Backed by {tech.law.label} <ArrowUpRight size={12} />
            </a>
          )}
        </div>
      ) : o ? (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <p className="text-[13.5px] leading-relaxed">{o.question}</p>
          <ul className="flex flex-col gap-1">
            {TECHNIQUES.filter((t) => t.op === o.id).map((t) => (
              <li key={t.id}>
                <button onClick={() => go(o.id, t.id)} className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-[12.5px] hover:bg-hover">
                  <Glyph name={ICON[t.id] ?? 'Dot'} size={13} className="text-muted" />
                  {t.name}
                  <span className="ml-auto text-[11px] text-muted">{DOMAINS[t.domain]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="border-t border-line pt-4 text-[12.5px] leading-relaxed text-muted">
          Every design move does one of four things to the eye or the mind. Pick one above, then a technique on the map, to see what it is, when to use it, the law behind it and real work that uses it.
        </p>
      )}
    </aside>
  );
}

function ExampleCard({ e }: { e: Example }) {
  const ts = e.techniques.map((id) => TECHNIQUES.find((t) => t.id === id)!).filter(Boolean);
  return (
    <a href={e.href} target={e.external ? '_blank' : undefined} rel={e.external ? 'noreferrer' : undefined} className="group flex flex-col gap-2 rounded-xl border border-line bg-surface p-2 transition-colors hover:border-[#4a5a4c]">
      {e.image ? (
        <img src={e.image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover object-top" />
      ) : e.swatch ? (
        <span className="flex aspect-[4/3] w-full overflow-hidden rounded-lg" aria-hidden>
          <span style={{ flex: 6, background: e.swatch[0] }} />
          <span style={{ flex: 3, background: e.swatch[1] }} />
          <span style={{ flex: 1, background: e.swatch[2] }} />
        </span>
      ) : (
        <span className="flex aspect-[4/3] w-full items-end rounded-lg bg-[#1a201b] p-3 text-[12px] leading-snug text-[#d3dad2]">{e.title}</span>
      )}
      <span className="flex flex-col gap-0.5 px-0.5">
        <span className="flex items-center gap-1 text-[12px] font-medium">
          <span className="truncate">{e.by}</span>
          {e.external && <ArrowUpRight size={11} className="shrink-0 text-muted" />}
        </span>
        {e.image || e.swatch ? <span className="truncate text-[11.5px] text-muted">{e.title}</span> : <span className="text-[11.5px] text-muted">{e.kind}</span>}
      </span>
      <span className="flex flex-wrap gap-1 px-0.5">
        {ts.slice(0, 3).map((t) => (
          <span key={t.id} className="inline-flex items-center gap-1 rounded px-1.5 py-[1px] text-[10px]" style={{ background: `${opOf(t.op).colour}1f`, color: opOf(t.op).colour }}>
            {t.name}
          </span>
        ))}
      </span>
    </a>
  );
}
