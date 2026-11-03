/**
 * Iris → Reference library: study plates you can explain, connect and apply.
 * Collection: the gallery. Focused map: purpose → mechanism → executions for one technique.
 * A study opens with numbered pins on its regions (01 Explain), the other work that shares the
 * technique (02 Connect), and a before/after on a task of yours that saves into a Studio
 * storyboard as a decision with its backing (03 Apply).
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { OPERATIONS, TECHNIQUES, type OperationId, type Technique } from './taxonomy';
import { PLATE_H, PLATE_W, STUDIES, studiesUsing, type Pin, type Study } from './studies';
import { fontsUrl } from '../styles/kits';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import type { PatternRef } from '../types';
import type { Project, StoryDecision } from '../studio/types';

const tech = (id: string) => TECHNIQUES.find((t) => t.id === id)!;
const opOf = (id: OperationId) => OPERATIONS.find((o) => o.id === id)!;
const INTENT: Record<OperationId, string> = { differentiate: 'focal point', group: 'relationships', sequence: 'reading order', infer: 'meaning' };
const USED = [...new Set(STUDIES.flatMap((s) => s.pins.map((p) => p.tech)))].map(tech);

/** routes: #/iris/library[/<study>[/<tab>]] */
export const readLibraryRoute = () => {
  const seg = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  return { study: STUDIES.find((s) => s.id === seg[2])?.id, tab: (['explain', 'connect', 'apply'].includes(seg[3]) ? seg[3] : 'explain') as Tab };
};
type Tab = 'explain' | 'connect' | 'apply';
const goStudy = (id?: string, tab?: Tab) => {
  window.location.hash = ['/iris/library', id, id && tab && tab !== 'explain' ? tab : undefined].filter(Boolean).join('/');
};

function useSerif() {
  useEffect(() => {
    if (document.getElementById('kit-fonts')) return;
    const l = document.createElement('link');
    l.id = 'kit-fonts';
    l.rel = 'stylesheet';
    l.href = fontsUrl();
    document.head.appendChild(l);
  }, []);
}

/** a 400×500 plate scaled to its box width */
export function Plate({ s, pins, active, onPin, className = '' }: { s: Study; pins?: boolean; active?: number; onPin?: (i: number) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setK(el.clientWidth / PLATE_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `${PLATE_W} / ${PLATE_H}`, background: s.bg }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PLATE_W, height: PLATE_H, transform: `scale(${k})`, transformOrigin: '0 0' }} aria-hidden>
        {s.plate}
      </div>
      {pins && active !== undefined && (
        <div className="pointer-events-none absolute border-2 border-[#d6f2a6] bg-[#d6f2a6]/10 transition-all duration-300" style={{ left: `${s.pins[active].box.x}%`, top: `${s.pins[active].box.y}%`, width: `${s.pins[active].box.w}%`, height: `${s.pins[active].box.h}%` }} />
      )}
      {pins &&
        s.pins.map((p, i) => (
          <button
            key={i}
            onClick={() => onPin?.(i)}
            className={`absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[11px] font-semibold shadow-lg transition-colors ${active === i ? 'border-[#d6f2a6] bg-[#c5f48b] text-[#1b2614]' : 'border-[#d6f2a6] bg-[#1c2a1d] text-[#e6f2d4] hover:bg-[#2b3d29]'}`}
            style={{ left: `${p.box.x + 2}%`, top: `${p.box.y + 2}%` }}
            aria-label={`${i + 1}: ${tech(p.tech).name}`}
            aria-pressed={active === i}
          >
            {i + 1}
          </button>
        ))}
    </div>
  );
}

/* ---------- page ---------- */

export function ReferenceLibrary() {
  useSerif();
  const [route, setRoute] = useState(readLibraryRoute);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<string | null>(null);
  const [op, setOp] = useState<OperationId | null>(null);
  const [view, setView] = useState<'collection' | 'map'>('collection');
  const [focus, setFocus] = useState<string>('isolation');
  useEffect(() => {
    const on = () => setRoute(readLibraryRoute());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const ql = q.trim().toLowerCase();
  const shown = STUDIES.filter(
    (s) =>
      (!filter || s.pins.some((p) => p.tech === filter)) &&
      (!op || s.pins.some((p) => tech(p.tech).op === op)) &&
      (!ql || [s.title, s.desc, s.kicker, s.theme, ...s.pins.map((p) => tech(p.tech).name)].join(' ').toLowerCase().includes(ql)),
  );
  const open = STUDIES.find((s) => s.id === route.study);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[260px] flex-1 max-w-[440px]">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="field h-10 pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a technique, intention or study" aria-label="Search studies" />
        </label>
        {view === 'collection' && (
          <>
            <select className="field h-10 w-auto" value={op ?? ''} onChange={(e) => (setOp((e.target.value || null) as OperationId | null), setFilter(null))} aria-label="Intention">
              <option value="">Any intention</option>
              {OPERATIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} · {INTENT[o.id]}
                </option>
              ))}
            </select>
            <select className="field h-10 w-auto" value={filter ?? ''} onChange={(e) => (setFilter(e.target.value || null), e.target.value && setFocus(e.target.value))} aria-label="Technique">
              <option value="">All techniques</option>
              {USED.filter((t) => !op || t.op === op).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {studiesUsing(t.id).length}
                </option>
              ))}
            </select>
          </>
        )}
        <div className="seg-group ml-auto" role="tablist" aria-label="Library view">
          <button role="tab" aria-selected={view === 'collection'} data-active={view === 'collection'} className="seg" onClick={() => setView('collection')}>
            Collection
          </button>
          <button role="tab" aria-selected={view === 'map'} data-active={view === 'map'} className="seg" onClick={() => setView('map')}>
            Focused map
          </button>
        </div>
      </div>

      {view === 'collection' ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[12.5px] text-muted">
              {shown.length} {shown.length === 1 ? 'study' : 'studies'}
              {filter ? ` · ${tech(filter).name}` : op ? ` · ${opOf(op).name}` : ' · all mechanisms'}
            </span>
            <span className="text-[12.5px] text-muted">Observe → interpret → adapt</span>
          </div>
          {shown.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-6 text-[13px] text-muted">No study matches. Clear the search or the filters.</p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
              {shown.map((s) => (
                <StudyCard key={s.id} s={s} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
      <section className="flex flex-col gap-3">
        <span className="label-caps">Start from the task: what does the design need to do?</span>
        <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2">
          {OPERATIONS.map((o) => {
            const n = USED.filter((t) => t.op === o.id).length;
            // the map shows one technique; its operation is the selected card
            const on = tech(focus).op === o.id;
            return (
              <button
                key={o.id}
                onClick={() => {
                  const first = USED.find((t) => t.op === o.id);
                  if (first) setFocus(first.id);
                }}
                aria-pressed={on}
                className="flex flex-col gap-1.5 rounded-2xl border p-4 text-left transition-colors"
                style={{ borderColor: on ? o.colour : 'var(--color-line)', background: on ? `${o.colour}12` : 'var(--color-surface)' }}
              >
                <span className="font-display text-[17px] font-medium" style={{ color: on ? o.colour : undefined }}>
                  {o.name}
                </span>
                <span className="text-[12.5px] text-muted">{o.question}</span>
                <span className="text-[11.5px] text-muted">
                  {n} technique{n === 1 ? '' : 's'} in the library
                </span>
              </button>
            );
          })}
        </div>
      </section>

        <FocusedMap t={tech(focus)} setFocus={setFocus} />
        </>
      )}

      <p className="border-t border-line pt-4 text-[12px] leading-relaxed text-muted">
        These are original studies drawn for Form to teach a technique in its purest form. They are not screenshots of anyone’s work. The interpretations are our annotation, not measured effects; real product executions live on the Map.
      </p>

      {open && <StudyView s={open} tab={route.tab} />}
    </div>
  );
}

function StudyCard({ s }: { s: Study }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative">
        <Plate s={s} />
        <span className="absolute left-3 top-3 rounded-full bg-[#1e2a20]/90 px-3 py-1 text-[11.5px] font-medium text-[#e6efe0]">Study 0{s.n}</span>
        <button onClick={() => goStudy(s.id)} className="absolute bottom-3 right-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1e2a20] px-3.5 text-[13px] font-medium text-[#e6efe0] transition-colors hover:bg-[#2b3d29]">
          Explain this <ArrowUpRight size={14} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a9c18d]">{s.kicker}</span>
        <h3 className="text-[16px] font-semibold">{s.title}</h3>
        <p className="text-[12.5px] leading-relaxed text-muted">{s.desc}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {s.pins.map((p, i) => (
            <span key={i} className="rounded-md border border-line px-2 py-[3px] text-[11.5px] text-[#c9d0c8]">
              {tech(p.tech).name}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

/* ---------- focused map: purpose → mechanism → executions ---------- */

function FocusedMap({ t, setFocus }: { t: Technique; setFocus: (id: string) => void }) {
  const o = opOf(t.op);
  const studies = studiesUsing(t.id);
  const pin = studies[0]?.pins.find((p) => p.tech === t.id);
  const [refs, setRefs] = useState<Record<string, PatternRef[]>>({});
  useEffect(() => {
    api.refs().then(setRefs).catch(() => {});
  }, []);
  const real = t.components.reduce((n, c) => n + (refs[c] ?? []).filter((r) => r.image).length, 0);
  const wrap = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const rights = useRef<(HTMLButtonElement | null)[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  useLayoutEffect(() => {
    const calc = () => {
      const w = wrap.current?.getBoundingClientRect();
      const a = left.current?.getBoundingClientRect();
      const m = mid.current?.getBoundingClientRect();
      if (!w || !a || !m) return;
      const c = (x1: number, y1: number, x2: number, y2: number) => `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
      const out = [c(a.right - w.left, a.top + a.height / 2 - w.top, m.left - w.left, m.top + m.height / 2 - w.top)];
      rights.current.forEach((r, i) => {
        if (!r) return;
        const b = r.getBoundingClientRect();
        const y = m.top + m.height * (0.3 + (0.4 * i) / Math.max(1, rights.current.length - 1)) - w.top;
        out.push(c(m.right - w.left, y, b.left - w.left, b.top + b.height / 2 - w.top));
      });
      setPaths(out);
    };
    calc();
    const ro = new ResizeObserver(calc);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [t.id, studies.length]);
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-[#141a17] p-6">
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="label-caps">One mechanism, multiple executions</span>
          <h2 className="font-display text-[26px] font-medium tracking-[-0.02em]">Follow the idea across studies.</h2>
          <span className="text-[12.5px] text-muted">01 Purpose → 02 Mechanism → 03 Execution. Pick a study to inspect the exact region.</span>
        </div>
        <select className="field h-9 w-auto" value={t.id} onChange={(e) => setFocus(e.target.value)} aria-label="Technique">
          {USED.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </div>
      <div ref={wrap} className="relative grid items-center gap-10 py-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1fr)]">
        <svg className="pointer-events-none absolute inset-0 h-full w-full max-lg:hidden" aria-hidden>
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={o.colour} strokeOpacity={0.6} strokeWidth={1.4} />
          ))}
        </svg>
        <div className="flex flex-col gap-2">
          <span className="label-caps">Intended purpose</span>
          <div ref={left} className="flex flex-col gap-1 rounded-xl border bg-surface p-4" style={{ borderColor: `${o.colour}88` }}>
            <span className="text-[16px] font-semibold" style={{ color: o.colour }}>
              {o.name}
            </span>
            <span className="text-[12.5px] text-muted">{o.question}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <span className="label-caps">Observable mechanism</span>
          <div ref={mid} className="flex flex-col gap-3 rounded-2xl border bg-[#1d2a20] p-6" style={{ borderColor: `${o.colour}88` }}>
            <h3 className="font-display text-[24px] font-medium">{t.name}</h3>
            <p className="text-[13.5px] leading-relaxed text-[#d3dad2]">{t.def}</p>
            {pin && <p className="text-[12.5px] leading-relaxed text-muted">Watch out: {pin.against}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              {studies[0] && (
                <button className="btn btn-primary h-9" onClick={() => goStudy(studies[0].id)}>
                  Inspect a study <ArrowUpRight size={14} />
                </button>
              )}
              {t.law && (
                <a href={`#/guidelines/${t.law.ref}`} className="btn h-9">
                  {t.law.label} <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <span className="label-caps">
            {studies.length} {studies.length === 1 ? 'study' : 'studies'} · {real} real references
          </span>
          {studies.map((s, i) => (
            <button key={s.id} ref={(el) => void (rights.current[i] = el)} onClick={() => goStudy(s.id)} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5 text-left transition-colors hover:border-[#4a5a4c]">
              <span className="w-12 shrink-0 overflow-hidden rounded-md">
                <Plate s={s} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[13.5px] font-medium">{s.title}</span>
                <span className="text-[11.5px] text-muted">{s.kicker}</span>
              </span>
            </button>
          ))}
          <a href={`#/iris/${t.op}/${t.id}`} className="mt-1 inline-flex items-center gap-1 self-start text-[12px] text-accent hover:underline">
            See the {real} real product references on the Map <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
      <p className="border-t border-line pt-3 text-[11.5px] text-muted">Connections describe curated relationships, not measured effects.</p>
    </section>
  );
}

/* ---------- study view: explain / connect / apply ---------- */

function StudyView({ s, tab }: { s: Study; tab: Tab }) {
  const head = useId();
  const [i, setI] = useState(0);
  const p = s.pins[i];
  const t = tech(p.tech);
  const close = () => goStudy();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
  useEffect(() => setI(0), [s.id]);
  return createPortal(
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-modal="true" aria-labelledby={head} className="fade-in flex max-h-full w-full max-w-[1240px] flex-col overflow-hidden rounded-[20px] border border-line bg-[#161d19] shadow-2xl">
        <header className="flex shrink-0 items-start gap-4 border-b border-line px-7 py-5">
          <div className="flex flex-col gap-1">
            <span className="label-caps">
              {s.kicker} · Study 0{s.n}
            </span>
            <h2 id={head} className="font-display text-[24px] font-medium tracking-[-0.02em]">
              {s.title}
            </h2>
          </div>
          <button className="icon-btn ml-auto" onClick={close} aria-label="Close" autoFocus>
            <X size={18} />
          </button>
        </header>
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto border-r border-line p-6 max-lg:border-b max-lg:border-r-0">
            <span className="text-[12px] text-muted">Study / original execution · click a number</span>
            <div className="mx-auto w-full max-w-[460px]">
              <Plate s={s} pins active={i} onPin={setI} className="rounded-lg" />
            </div>
            <p className="text-[11.5px] leading-relaxed text-muted">An original study drawn for Form. It is not a screenshot of another designer’s work.</p>
          </div>
          <div className="flex min-h-0 flex-col">
            <nav className="flex shrink-0 gap-6 border-b border-line px-7" role="tablist">
              {(['explain', 'connect', 'apply'] as const).map((k, n) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => goStudy(s.id, k)} className={`-mb-px border-b-2 py-3.5 text-[14px] transition-colors ${tab === k ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
                  0{n + 1} {k[0].toUpperCase() + k.slice(1)}
                </button>
              ))}
            </nav>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-7">
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Technique in this study">
                {s.pins.map((x, n) => (
                  <button key={n} role="radio" aria-checked={i === n} onClick={() => setI(n)} className={`h-9 rounded-lg border px-3 text-[13px] transition-colors ${i === n ? 'border-transparent bg-accent text-on-accent' : 'border-line hover:bg-hover'}`}>
                    {n + 1} · {tech(x.tech).name}
                  </button>
                ))}
              </div>
              {tab === 'explain' && <Explain p={p} t={t} />}
              {tab === 'connect' && <Connect s={s} t={t} />}
              {tab === 'apply' && <Apply s={s} p={p} t={t} />}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Part({ n, title, children, tone }: { n: string; title: string; children: ReactNode; tone?: 'interpret' }) {
  return (
    <div className={`flex flex-col gap-2 rounded-xl border p-4 ${tone ? 'border-[#4a3e2c] bg-[#221d16]' : 'border-[#2f3c31] bg-[#19221c]'}`}>
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a9c18d]">
        {n} / {title}
      </span>
      <p className="text-[14px] leading-relaxed">{children}</p>
    </div>
  );
}

function Explain({ p, t }: { p: Pin; t: Technique }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <h3 className="font-display text-[24px] font-medium">{t.name}</h3>
        <span className="ml-auto rounded-md border border-[#5c4a22] px-2 py-[3px] text-[11px] text-[#f1c45c]">Curated analysis</span>
      </div>
      <Part n="01" title="What you see">
        {p.visible}
      </Part>
      <Part n="02" title="What it may communicate · interpretation" tone="interpret">
        {p.communicates}
      </Part>
      <Part n="03" title="How to use it in your design">
        {p.transfer}
      </Part>
      <Part n="04" title="Where it may work against the task">
        {p.against}
      </Part>
      <p className="text-[12.5px] leading-relaxed text-muted">
        {t.law ? (
          <>
            Backed by{' '}
            <a href={`#/guidelines/${t.law.ref}`} className="text-accent underline-offset-2 hover:underline">
              {t.law.label} ↗
            </a>
            . The law supports the concept; the reading of this study is our annotation.
          </>
        ) : (
          'No single law backs this one; it rests on shared cultural reading. The reading of this study is our annotation.'
        )}
      </p>
      <div className="flex items-center gap-3 border-t border-line pt-4">
        <span className="text-[12.5px] leading-relaxed text-muted">
          Keep the mechanism.
          <br />
          Change the execution.
        </span>
        <button className="btn btn-primary ml-auto" onClick={() => goStudy(readLibraryRoute().study, 'apply')}>
          Try it on a task <ArrowUpRight size={14} />
        </button>
      </div>
    </>
  );
}

function Connect({ s, t }: { s: Study; t: Technique }) {
  const others = studiesUsing(t.id).filter((x) => x.id !== s.id);
  return (
    <>
      <h3 className="font-display text-[24px] font-medium leading-tight">
        Same mechanism.
        <br />
        Different execution.
      </h3>
      <p className="text-[13px] text-muted">These studies share {t.name.toLowerCase()}, even when subject, palette and composition differ.</p>
      {others.length === 0 && <p className="text-[13px] text-muted">No other study uses it yet. The Map has real product references.</p>}
      {others.map((x) => {
        const pin = x.pins.find((k) => k.tech === t.id)!;
        return (
          <button key={x.id} onClick={() => goStudy(x.id, 'connect')} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3 text-left transition-colors hover:border-[#4a5a4c]">
            <span className="w-20 shrink-0 overflow-hidden rounded-md">
              <Plate s={x} />
            </span>
            <span className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[15px] font-semibold">{x.title}</span>
              <span className="text-[12.5px] leading-relaxed text-muted">{pin.visible}</span>
              <span className="self-start rounded-md border border-line px-2 py-[2px] text-[11px]">{t.name}</span>
            </span>
          </button>
        );
      })}
      <a href={`#/iris/${t.op}/${t.id}`} className="inline-flex items-center gap-1 self-start text-[12.5px] text-accent hover:underline">
        See real product references for {t.name} on the Map <ArrowUpRight size={12} />
      </a>
    </>
  );
}

/* ---------- apply: one mechanism, before and after, saved as a decision ---------- */

const CHANGE: Record<string, string> = {
  isolation: 'The primary action gets its own zone with space around it; the other actions move below as quiet links.',
  'loud-accent': 'Only the primary action keeps the accent colour; the others become neutral.',
  'one-primary': 'One filled button; the rest become secondary links.',
  'scale-contrast': 'The headline becomes much larger; the supporting text stays one calm size.',
  'size-hierarchy': 'Two clear levels: a large headline and small, separate supporting text.',
  'common-region': 'The actions are grouped in one tinted strip that belongs to the article.',
  alignment: 'Headline, text and actions share one left edge.',
  'step-indicator': 'The path is numbered: read, summarise, save.',
  similarity: 'Share and Save look identical, because they behave alike; the primary looks different.',
  'visual-association': 'An icon borrows a familiar shape (a page with lines) so the summary reads as “a shorter version”.',
};

function Canvas({ t, after }: { t: string; after: boolean }) {
  const on = (x: string | string[]) => after && (Array.isArray(x) ? x.includes(t) : t === x);
  const big = on(['scale-contrast', 'size-hierarchy']);
  const primary = on(['loud-accent', 'one-primary', 'isolation', 'similarity']);
  // the alignment experiment starts misaligned and lines everything up after
  const aligned = t !== 'alignment' || after;
  const btn = (label: string, main?: boolean) => (
    <span className={`rounded-md border px-3 py-1.5 text-[12px] ${main && primary ? 'border-[#4f6f3a] bg-[#4f6f3a] text-white' : primary && !main ? 'border-transparent text-[#3f4d36] underline-offset-2' : 'border-[#c7d0bb] bg-[#eef1e6] text-[#33402c]'}`}>{label}</span>
  );
  const actions = <div className="flex flex-wrap gap-2">{on('isolation') ? null : (<>{btn('Summarise with AI', true)}{btn('Share')}{btn('Save')}</>)}</div>;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#d6dccb] bg-[#f3f2ea] p-5 text-[#26331f]">
      {on('step-indicator') && (
        <div className="flex gap-2 text-[11px]">
          {['1 Read', '2 Summarise', '3 Save'].map((x, n) => (
            <span key={x} className={`rounded-full px-2.5 py-0.5 ${n === 1 ? 'bg-[#4f6f3a] text-white' : 'bg-[#e2e6d7]'}`}>{x}</span>
          ))}
        </div>
      )}
      <h4 className={`font-semibold leading-tight tracking-[-0.02em] ${big ? 'text-[30px]' : 'text-[18px]'}`} style={{ marginLeft: aligned ? 0 : 14 }}>
        Markets rally as rate fears ease
      </h4>
      <p className="text-[12px] leading-relaxed text-[#5b6750]" style={{ marginLeft: aligned ? 0 : 28 }}>
        Example article · a fixed canvas to see one mechanism change. Your task informs the rationale below.
      </p>
      {on('isolation') ? (
        <div className="flex flex-col gap-3 py-4">
          <span className="self-start rounded-md bg-[#4f6f3a] px-4 py-2 text-[13px] text-white">Summarise with AI</span>
          <span className="flex gap-4 text-[11.5px] text-[#5b6750]">
            <span>Share</span>
            <span>Save</span>
          </span>
        </div>
      ) : on('common-region') ? (
        <div className="flex items-center gap-2 rounded-lg bg-[#e3e9d6] p-2.5">
          {btn('Summarise with AI', true)}
          {btn('Share')}
          {btn('Save')}
        </div>
      ) : (
        <div style={{ marginLeft: aligned ? 0 : 6 }} className="flex items-center gap-2">
          {on('visual-association') && <span className="grid h-7 w-6 place-items-center rounded-sm border border-[#9aa58b] bg-white text-[8px] leading-none text-[#9aa58b]">≡</span>}
          {actions}
        </div>
      )}
      <div className="flex flex-col gap-1.5 pt-1">
        {[100, 100, 76].map((w, n) => (
          <span key={n} className="h-1.5 rounded-full bg-[#d9ddcf]" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

function Apply({ s, p, t }: { s: Study; p: Pin; t: Technique }) {
  const toast = useToast();
  const [task, setTask] = useState('Help readers notice an optional AI summary without leaving the article.');
  const [after, setAfter] = useState(true);
  const [why, setWhy] = useState('');
  const [trade, setTrade] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [pid, setPid] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .projects()
      .then((ps) => {
        setProjects(ps);
        setPid((x) => x || ps[0]?.id || '');
      })
      .catch(() => {});
  }, []);
  useEffect(() => setAfter(true), [t.id]);
  const change = CHANGE[t.id] ?? p.transfer;
  const save = async () => {
    if (!pid) return;
    setBusy(true);
    try {
      const pr = await api.project(pid);
      const d: StoryDecision = {
        id: `d-iris-${Date.now().toString(36)}`,
        stage: 'design',
        question: task.trim() || 'Which mechanism serves this task?',
        choice: `Apply ${t.name}: ${change}`,
        rejected: trade.trim() ? `Open trade-off: ${trade.trim()}` : undefined,
        proposedBy: 'you',
        argument: why.trim() || p.transfer,
        backing: [
          ...(t.law ? [{ kind: 'law' as const, ref: t.law.ref, label: t.law.label, applies: p.transfer }] : []),
          { kind: 'guideline' as const, ref: `#/iris/library/${s.id}`, label: `Iris study 0${s.n} · ${s.title}`, applies: p.visible },
        ],
      };
      const next = { ...pr, story: { decisions: [...(pr.story?.decisions ?? []), d], writtenOnVersion: pr.story?.writtenOnVersion ?? pr.contextVersion } };
      await api.saveProject(next, pr.updatedAt);
      toast(`Saved to ${pr.title}’s storyboard`);
      setBusy(false);
    } catch {
      toast('Couldn’t save: the project changed or the API is down. Try again.');
      setBusy(false);
    }
  };
  return (
    <>
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">Study → technique → experiment → decision</span>
      <h3 className="font-display text-[22px] font-medium leading-snug">
        Borrow {t.name.toLowerCase()},
        <br />
        keep your own design.
      </h3>
      <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
        What are you trying to achieve?
        <textarea className="field h-auto resize-y py-2.5 text-[13.5px] font-normal leading-relaxed" rows={2} value={task} onChange={(e) => setTask(e.target.value)} />
      </label>
      <div className="flex flex-col gap-2">
        <div className="flex items-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{after ? 'After · one mechanism applied' : 'Before'}</span>
          <button className="btn ml-auto h-8 text-[12.5px]" onClick={() => setAfter(!after)}>
            Show {after ? 'before' : 'after'}
          </button>
        </div>
        <Canvas t={t.id} after={after} />
      </div>
      <p className="rounded-xl border border-[#42523b] bg-[#1c231d] p-3.5 text-[13px] leading-relaxed">
        <span className="font-semibold">What changes: </span>
        {change}
      </p>
      <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
        Why does this fit your task?
        <textarea className="field h-auto resize-y py-2.5 text-[13px] font-normal leading-relaxed" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Connect the mechanism to what people are trying to do, not to a preferred look." />
      </label>
      <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
        What trade-off or test remains?
        <textarea className="field h-auto resize-y py-2.5 text-[13px] font-normal leading-relaxed" rows={2} value={trade} onChange={(e) => setTrade(e.target.value)} placeholder={p.against} />
      </label>
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <select className="field h-9 w-auto max-w-[260px]" value={pid} onChange={(e) => setPid(e.target.value)} aria-label="Studio project">
          {projects.length === 0 && <option value="">No Studio projects</option>}
          {projects.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" disabled={!pid || busy} onClick={save}>
          Save to storyboard
        </button>
        {pid && (
          <a href={`#/studio/${pid}/storyboard`} className="text-[12.5px] text-accent underline-offset-2 hover:underline">
            Open storyboard ↗
          </a>
        )}
      </div>
      <p className="text-[11.5px] leading-relaxed text-muted">Saving records your proposal as a storyboard decision, linked to this study and its law. It doesn’t validate the design or change any screen.</p>
    </>
  );
}

