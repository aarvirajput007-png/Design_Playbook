/**
 * Storyboard: the project told as a case study, Brief → Deliver. It only reads the project file —
 * who owned each step, what they concluded and why, the wireframes, the context the work started
 * from (moodboard), how the discussion moved, and where it ended. Nothing here is editable; every
 * chapter links back to the stage where the work lives.
 */
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { exportToBoard } from './toBoard';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowUpRight, BookMarked, Check, CircleDashed, FlaskConical, HelpCircle, Landmark, Minus, Plus, Scale, TriangleAlert } from 'lucide-react';
import { KITS, fontsUrl, type Kit } from '../styles/kits';
import { KIT_SCREENS } from '../styles/KitScreens';
import { HERO_W, HERO_H } from '../styles/KitHero';
import { api } from '../lib/api';
import type { PatternRef } from '../types';
import { SPECIALISTS, STAGES, type Backing, type Message, type Project, type SpecialistId, type StageId, type StoryDecision, type WireScreen } from './types';
import { allConcerns, fmtDate, inputKindLabel, requestTypeLabel, specialist, STATUS_LABEL } from './helpers';
import { Avatar } from './Avatar';
import { ComponentChip, WireCard } from './stages/Explore';
import { StatusDot } from './ui';
import { DESIGNS, DESIGN_VERSIONS } from './designs';
import { DesignViewer } from './designs/Viewer';

/** the first n sentences: enough to tell the story, the full text lives in the stage */
const lead = (t: string, n = 2) => {
  const s = t.split('\n')[0].match(/[^.!?]+[.!?]+['"’”)]*(\s|$)/g);
  return s ? s.slice(0, n).join('').trim() : t;
};
const nameOf = (id: string) => (id === 'you' ? 'You' : specialist(id as SpecialistId).name);
const msgAuthor = (p: Project, id: string) => p.discussion.rounds.flatMap((r) => r.messages).find((m) => m.id === id)?.by;

const CHAPTERS = [
  { id: 'brief', n: '01', label: 'Brief' },
  { id: 'define', n: '02', label: 'Define' },
  { id: 'moodboard', n: '—', label: 'Moodboard' },
  { id: 'explore', n: '03', label: 'Explore' },
  { id: 'design', n: '04', label: 'Design' },
  { id: 'deliver', n: '05', label: 'Deliver' },
  { id: 'why', n: '?', label: 'Why: decisions' },
  { id: 'outcome', n: '→', label: 'Outcome' },
] as const;

export function Storyboard({ p, onOpen }: { p: Project; onOpen: (s: StageId, tab?: string) => void }) {
  const kit = KITS.find((k) => k.id === p.brand);
  const chapters = p.requestType === 'critique' ? [{ id: 'critique', n: '00', label: 'The design' }, ...CHAPTERS] : CHAPTERS;
  const [on, setOn] = useState<string>(chapters[0].id);
  // highlight the chapter in view
  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(`sb-${c.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id.slice(3))), { rootMargin: '-30% 0px -60% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // chapters only change with the project type
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.requestType]);
  return (
    <div className="px-8 pb-24 pt-6 max-lg:px-6">
      <div className="mx-auto grid max-w-[1240px] gap-10 xl:grid-cols-[168px_minmax(0,1fr)]">
        <nav aria-label="Storyboard chapters" className="sticky top-6 self-start max-xl:hidden">
          <ol className="flex flex-col gap-0.5 border-l border-line">
            {chapters.map((c) => (
              <li key={c.id}>
                <a href={`#sb-${c.id}`} onClick={(e) => (e.preventDefault(), document.getElementById(`sb-${c.id}`)?.scrollIntoView({ behavior: 'smooth' }))} className={`-ml-px flex items-center gap-3 border-l py-1.5 pl-4 text-[13px] transition-colors ${on === c.id ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
                  <span className="w-5 font-mono text-[10.5px]">{c.n}</span>
                  {c.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex min-w-0 flex-col gap-16">
          <Hero p={p} kit={kit} />
          {p.requestType === 'critique' && <CritiqueChapter p={p} />}
          <BriefChapter p={p} onOpen={onOpen} />
          <DefineChapter p={p} onOpen={onOpen} />
          <Moodboard p={p} kit={kit} />
          <ExploreChapter p={p} onOpen={onOpen} />
          <DesignChapter p={p} onOpen={onOpen} />
          <DeliverChapter p={p} onOpen={onOpen} />
          <WhyChapter p={p} />
          <Outcome p={p} onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ---------- frame ---------- */

function Hero({ p, kit }: { p: Project; kit?: Kit }) {
  return (
    <header className="flex flex-col gap-6 rounded-3xl border border-line bg-surface p-8 max-md:p-6">
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
        <span className="rounded-[6px] border border-accent/45 px-2 py-[4px] text-[10px] font-semibold uppercase leading-none tracking-[0.13em] text-accent">{requestTypeLabel(p.requestType)}</span>
        <span>{inputKindLabel(p.inputKind)}</span>
        {kit && <span>· {kit.name} kit</span>}
        <span>· Started {fmtDate(p.createdAt)}</span>
        <span>· Updated {fmtDate(p.updatedAt)}</span>
      </div>
      <div className="flex flex-col gap-3">
        <span className="label-caps">The requirement, as it arrived</span>
        <blockquote className="max-w-[860px] font-display text-[26px] font-medium leading-snug tracking-[-0.02em] max-md:text-[21px]">{/["“]/.test(p.request) ? p.request : `“${p.request}”`}</blockquote>
      </div>
      <ol className="grid grid-cols-5 gap-2 max-md:grid-cols-1">
        {STAGES.map((s, i) => (
          <li key={s.id} className="flex flex-col gap-2 rounded-xl border border-line bg-canvas p-3">
            <span className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] text-muted">0{i + 1} · {s.name}</span>
              <StatusDot status={p.stages[s.id].status} />
            </span>
            <span className="flex items-center gap-2">
              <span className="flex -space-x-1.5">
                {s.owners.map((o) => (
                  <Avatar key={o} id={o} size={24} />
                ))}
              </span>
              <span className="truncate text-[12.5px] text-ink">{s.owners.map((o) => specialist(o).name).join(' + ')}</span>
            </span>
            <span className="text-[11.5px] text-muted">{STATUS_LABEL[p.stages[s.id].status]}</span>
          </li>
        ))}
      </ol>
    </header>
  );
}

function Chapter({ id, stage, n, title, kicker, owners, onOpen, children, tab }: { id: string; stage?: StageId; n: string; title: string; kicker: string; owners: SpecialistId[]; onOpen?: (s: StageId, tab?: string) => void; children: ReactNode; tab?: string }) {
  return (
    <section id={`sb-${id}`} className="flex scroll-mt-6 flex-col gap-6">
      <header className="flex flex-wrap items-end gap-x-6 gap-y-3 border-b border-line pb-5">
        <span className="font-display text-[44px] font-medium leading-none tracking-[-0.04em] text-[#3d4746]">{n}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="label-caps">{kicker}</span>
          <h2 className="font-display text-[26px] font-medium leading-tight tracking-[-0.025em]">{title}</h2>
        </div>
        {owners.length > 2 ? (
          // the whole team: a compact stack, so the header keeps one line like every other chapter
          <div className="flex items-center gap-3" title={owners.map((o) => `${specialist(o).name} · ${specialist(o).role}`).join('\n')}>
            <span className="flex -space-x-2">
              {owners.map((o) => (
                <span key={o} className="rounded-full ring-2 ring-canvas">
                  <Avatar id={o} size={32} />
                </span>
              ))}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[13px] font-medium">{owners.length === SPECIALISTS.length ? 'The whole team' : `${owners.length} specialists`}</span>
              <span className="text-[11.5px] text-muted">{owners.map((o) => specialist(o).name).join(', ')}</span>
            </span>
          </div>
        ) : owners.length > 0 && (
          <div className="flex items-center gap-3">
            {owners.map((o) => {
              const s = specialist(o);
              return (
                <span key={o} className="flex items-center gap-2">
                  <Avatar id={o} size={32} />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[13px] font-medium">{s.name}</span>
                    <span className="text-[11.5px] text-muted">{s.role}</span>
                  </span>
                </span>
              );
            })}
          </div>
        )}
        {stage && onOpen && (
          <button className="btn h-8 text-[12.5px]" onClick={() => onOpen(stage, tab)}>
            Open stage <ArrowUpRight size={13} />
          </button>
        )}
      </header>
      {children}
    </section>
  );
}

function Lens({ who, children }: { who: SpecialistId; children?: ReactNode }) {
  const s = specialist(who);
  return (
    <p className="max-w-[860px] text-[14px] leading-relaxed text-[#c9d0c8]">
      <span className="text-muted">{s.name}’s lens: </span>
      <span className="text-ink">{s.lens.toLowerCase()}.</span> {children}
    </p>
  );
}

function Block({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 ${className}`}>
      <span className="label-caps">{title}</span>
      {children}
    </div>
  );
}

/* ---------- 01 Brief ---------- */

function BriefChapter({ p, onOpen }: { p: Project; onOpen: (s: StageId) => void }) {
  const b = p.brief;
  const by = (k: 'open' | 'answered' | 'assumed') => p.questions.filter((q) => q.status === k).length;
  return (
    <Chapter id="brief" stage="brief" n="01" kicker="Brief · how the requirement was read" title={STAGES[0].title} owners={['maya']} onOpen={onOpen}>
      <Lens who="maya">She turned one sentence into a scoped brief and listed everything that was not said.</Lens>
      <div className="grid gap-3 md:grid-cols-2">
        <Block title="Problem">
          <p className="text-[13.5px] leading-relaxed">{b.problem || '—'}</p>
        </Block>
        <Block title="Audience">
          <p className="text-[13.5px] leading-relaxed">{b.audience || '—'}</p>
        </Block>
        <Block title="In scope">
          <p className="text-[13px] leading-relaxed text-[#c9d0c8]">{b.scope || '—'}</p>
        </Block>
        <Block title="Out of scope">
          <p className="text-[13px] leading-relaxed text-[#c9d0c8]">{b.exclusions || '—'}</p>
        </Block>
      </div>
      <Block title={`Questions for the PM · ${p.questions.length}  —  ${by('answered')} answered · ${by('assumed')} assumed · ${by('open')} open`}>
        <ol className="flex flex-col divide-y divide-line">
          {p.questions.map((q) => (
            <li key={q.id} className="grid gap-x-4 gap-y-1 py-3 md:grid-cols-[92px_minmax(0,1fr)]">
              <span className={`inline-flex h-6 items-center gap-1.5 self-start text-[11.5px] font-medium ${q.status === 'answered' ? 'text-accent' : q.status === 'assumed' ? 'text-[#f1c45c]' : 'text-muted'}`}>
                {q.status === 'answered' ? <Check size={13} /> : q.status === 'assumed' ? <TriangleAlert size={13} /> : <HelpCircle size={13} />}
                {q.status}
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-[13.5px] leading-snug">
                  <span className="font-mono text-[11px] text-muted">{q.id} · {specialist(q.askedBy).name} · </span>
                  {q.text}
                </span>
                {q.answer && <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{q.status === 'assumed' ? 'Assumed: ' : 'Answer: '}{q.answer}</span>}
                {!q.answer && q.why && <span className="text-[12.5px] leading-relaxed text-muted">Why it matters: {q.why}</span>}
              </div>
            </li>
          ))}
        </ol>
      </Block>
      <div className="grid gap-3 md:grid-cols-[1fr_1.3fr]">
        <Block title="Success">
          <p className="text-[13px] leading-relaxed text-[#c9d0c8]">{b.success || '—'}</p>
        </Block>
        <Block title={`Acceptance criteria · ${b.acceptance.length}`}>
          <ol className="flex flex-col gap-2">
            {b.acceptance.map((a, i) => (
              <li key={i} className="flex gap-3 text-[13px] leading-relaxed">
                <span className="font-mono text-[11px] leading-[20px] text-muted">{i + 1}</span>
                {a}
              </li>
            ))}
          </ol>
        </Block>
      </div>
    </Chapter>
  );
}

/* ---------- 02 Define ---------- */

function DefineChapter({ p, onOpen }: { p: Project; onOpen: (s: StageId) => void }) {
  const ev = p.define.findings.filter((f) => f.kind === 'evidence');
  const as = p.define.findings.filter((f) => f.kind === 'assumption');
  return (
    <Chapter id="define" stage="define" n="02" kicker="Define · what is known, and what is only believed" title={STAGES[1].title} owners={['kai']} onOpen={onOpen}>
      <Lens who="kai">Every claim is either sourced or labelled as an assumption, so later decisions can see what they stand on.</Lens>
      <div className="grid items-start gap-3 md:grid-cols-2">
        <Block title={`Evidence · ${ev.length}`}>
          <Findings list={ev} />
        </Block>
        <Block title={`Assumptions to validate · ${as.length}`} className="border-[#4a4126]">
          <Findings list={as} />
        </Block>
      </div>
      {p.define.journey.length > 0 && (
        <Block title="User journey">
          <ol className="grid gap-2 md:grid-cols-4">
            {p.define.journey.map((j, i) => (
              <li key={i} className="flex flex-col gap-1.5 rounded-xl border border-line bg-canvas p-3">
                <span className="font-mono text-[10.5px] text-accent">Step {i + 1}</span>
                <span className="text-[12.5px] leading-relaxed">{j}</span>
              </li>
            ))}
          </ol>
        </Block>
      )}
      {p.define.screens.length > 0 && (
        <Block title="Screen inventory">
          <ul className="grid gap-x-6 gap-y-2 md:grid-cols-2">
            {p.define.screens.map((s) => (
              <li key={s.id} className="text-[13px] leading-relaxed">
                <span className="font-mono text-[11px] text-muted">{s.id} </span>
                <span className="font-medium">{s.name}</span>
                <span className="text-muted"> — {s.purpose}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}
    </Chapter>
  );
}

function Findings({ list }: { list: Project['define']['findings'] }) {
  if (!list.length) return <p className="text-[13px] text-muted">None recorded.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {list.map((f) => (
        <li key={f.id} className="flex flex-col gap-1">
          <span className="text-[13px] leading-relaxed">
            <span className="font-mono text-[11px] text-muted">{f.id} </span>
            {f.text}
          </span>
          {f.source && (
            /^https?:/.test(f.source) ? (
              <a href={f.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 self-start text-[11.5px] text-accent hover:underline">
                {new URL(f.source).hostname.replace(/^www\./, '')} <ArrowUpRight size={11} />
              </a>
            ) : (
              <span className="text-[11.5px] text-muted">Source: {f.source}</span>
            )
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Moodboard ---------- */

/** A 1280×800 kit screen scaled to its box. */
function KitShot({ kit, C }: { kit: Kit; C: (x: { k: Kit }) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / HERO_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-lg border border-line" style={{ aspectRatio: `${HERO_W} / ${HERO_H}` }} inert>
      <div style={{ width: HERO_W, height: HERO_H, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'absolute', inset: 0 }}>{C({ k: kit })}</div>
    </div>
  );
}

function Moodboard({ p, kit }: { p: Project; kit?: Kit }) {
  const [refs, setRefs] = useState<Record<string, PatternRef[]>>({});
  useEffect(() => {
    api.refs().then(setRefs).catch(() => {});
    if (kit && !document.getElementById('kit-fonts')) {
      const l = document.createElement('link');
      l.id = 'kit-fonts';
      l.rel = 'stylesheet';
      l.href = fontsUrl();
      document.head.appendChild(l);
    }
  }, [kit]);
  const used = [...new Set(p.directions.flatMap((d) => d.components))];
  const shots = used.flatMap((c) => (refs[c] ?? []).filter((r) => r.image).slice(0, 1).map((r) => ({ c, r }))).slice(0, 8);
  const screens = kit ? KIT_SCREENS[kit.id] ?? [] : [];
  const sw = kit ? (['primary', 'ink', 'surface', 'bg', 'accent', 'glow', 'gain', 'loss'] as const).filter((k) => kit.colors[k]).map((k) => [k, kit.colors[k]!] as const) : [];
  return (
    <Chapter id="moodboard" n="—" kicker="Moodboard · the context the team designed into" title="What it has to live inside." owners={[]}>
      {!kit && !shots.length ? (
        <p className="text-[13.5px] text-muted">No brand kit or references are attached to this project.</p>
      ) : (
        <>
          {kit && (
            <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
              <Block title={`${kit.name} · palette`}>
                <div className="grid grid-cols-4 gap-2">
                  {sw.map(([k, v]) => (
                    <div key={k} className="flex flex-col gap-1.5">
                      <span className="h-14 rounded-lg border border-white/10" style={{ background: v }} />
                      <span className="text-[11.5px] capitalize">{k}</span>
                      <span className="font-mono text-[10.5px] text-muted">{v}</span>
                    </div>
                  ))}
                </div>
              </Block>
              <Block title="Type and feel">
                <div className="flex flex-col gap-3 rounded-xl p-4" style={{ background: kit.colors.surface, color: kit.colors.ink }}>
                  <span style={{ fontFamily: kit.fonts.display.family, fontWeight: kit.fonts.display.weight, fontSize: 26, letterSpacing: `${kit.fonts.display.tracking}em`, lineHeight: 1.1 }}>Reliance Industries ₹2,912.40</span>
                  <span style={{ fontFamily: kit.fonts.body.family, fontSize: 13, color: kit.colors.muted }}>
                    {kit.fonts.display.family} for headlines · {kit.fonts.body.family} for data UI{kit.fonts.mono ? ` · ${kit.fonts.mono} for figures` : ''}
                  </span>
                  <span className="flex gap-2" style={{ fontFamily: kit.fonts.mono ?? kit.fonts.body.family, fontSize: 13 }}>
                    <span style={{ color: kit.colors.gain ?? kit.colors.success }}>+1.84%</span>
                    <span style={{ color: kit.colors.loss ?? kit.colors.danger }}>−0.62%</span>
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-muted">{kit.mood}</p>
              </Block>
            </div>
          )}
          {screens.length > 0 && kit && (
            <Block title="Today’s pages the AI lands on">
              <div className="grid gap-4 md:grid-cols-2">
                {screens.map((s) => (
                  <figure key={s.id} className="flex flex-col gap-2">
                    <KitShot kit={kit} C={s.C} />
                    <figcaption className="text-[12px] text-muted">{s.name}</figcaption>
                  </figure>
                ))}
              </div>
            </Block>
          )}
          {shots.length > 0 && (
            <Block title="How others solve the patterns we use · Seen in">
              <div className="grid grid-cols-4 gap-3 max-md:grid-cols-2">
                {shots.map(({ c, r }) => (
                  <a key={c} href={r.url} target="_blank" rel="noreferrer" className="group flex flex-col gap-1.5">
                    <img src={r.image} alt={`${r.brand}: ${r.title}`} loading="lazy" className="aspect-[4/3] w-full rounded-lg border border-line object-cover object-top transition-opacity group-hover:opacity-85" />
                    <span className="text-[12px] font-medium">{r.brand}</span>
                    <span className="truncate font-mono text-[10.5px] text-muted">{c}</span>
                  </a>
                ))}
              </div>
            </Block>
          )}
        </>
      )}
    </Chapter>
  );
}

/* ---------- 03 Explore ---------- */

function ExploreChapter({ p, onOpen }: { p: Project; onOpen: (s: StageId, tab?: string) => void }) {
  return (
    <Chapter id="explore" stage="explore" n="03" kicker="Explore · two genuinely different ways in" title={STAGES[2].title} owners={['arjun', 'elena']} onOpen={onOpen}>
      <p className="max-w-[860px] text-[14px] leading-relaxed text-[#c9d0c8]">
        <span className="text-muted">Arjun</span> mapped what exists and what each idea would break; <span className="text-muted">Elena</span> pushed for the best experience after every action. Together they drew two directions, each with wireframes and states.
      </p>
      {p.directions.length === 0 ? (
        <p className="text-[13.5px] text-muted">No directions drafted yet.</p>
      ) : (
        p.directions.map((d) => (
          <article key={d.id} className={`flex flex-col gap-5 rounded-2xl border p-6 ${p.chosen === d.id ? 'border-accent/55 bg-[#1c231d]' : 'border-line bg-surface'}`}>
            <div className="flex items-start gap-4">
              <span className={`grid size-10 shrink-0 place-items-center rounded-full font-display text-[17px] font-semibold ${p.chosen === d.id || (!p.chosen && p.discussion.conclusion?.recommendation === d.id) ? 'bg-accent text-on-accent' : 'bg-hover text-muted'}`}>{d.id}</span>
              <div className="flex min-w-0 flex-col gap-2">
                <h3 className="font-display text-[21px] font-medium tracking-[-0.015em]">
                  {d.title}
                  {p.chosen === d.id && <span className="ml-3 align-middle text-[11px] font-semibold uppercase tracking-[0.13em] text-accent">Chosen</span>}
                  {!p.chosen && p.discussion.conclusion?.recommendation === d.id && <span className="ml-3 align-middle text-[11px] font-semibold uppercase tracking-[0.13em] text-accent">Recommended</span>}
                </h3>
                <p className="max-w-[860px] text-[13.5px] leading-relaxed text-muted">{d.summary}</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <ul className="flex flex-col gap-2" aria-label="Pros">
                {d.pros.map((x) => (
                  <li key={x} className="flex gap-2 text-[12.5px] leading-relaxed">
                    <Plus size={13} className="mt-[3px] shrink-0 text-accent" aria-label="Pro" />
                    {x}
                  </li>
                ))}
              </ul>
              <ul className="flex flex-col gap-2" aria-label="Cons">
                {d.cons.map((x) => (
                  <li key={x} className="flex gap-2 text-[12.5px] leading-relaxed text-[#c6cec3]">
                    <Minus size={13} className="mt-[3px] shrink-0 text-[#f5a656]" aria-label="Con" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <span className="label-caps">Wireframe flow · {d.screens.length} screens</span>
              <div className="-mx-6 overflow-x-auto px-6 pb-2">
                <ol className="flex min-w-max items-stretch">
                  {d.screens.map((s, k) => (
                    <Fragment key={s.id}>
                      {k > 0 && (
                        <li aria-hidden className="grid w-8 shrink-0 place-items-center text-muted">
                          <ArrowRight size={15} />
                        </li>
                      )}
                      <li className="flex flex-col gap-2">
                        <WireCard s={s} n={k + 1} state="default" />
                        {s.inspiredBy && <Inspiration b={s.inspiredBy} p={p} />}
                      </li>
                    </Fragment>
                  ))}
                </ol>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {d.components.map((c) => (
                <ComponentChip key={c} id={c} />
              ))}
            </div>
          </article>
        ))
      )}
    </Chapter>
  );
}

/* ---------- 04 Design ---------- */

function DesignChapter({ p, onOpen }: { p: Project; onOpen: (s: StageId) => void }) {
  const map = p.design.components;
  const [A, B] = [p.directions.find((d) => d.id === 'A'), p.directions.find((d) => d.id === 'B')];
  const shared = A && B ? A.components.filter((c) => B.components.includes(c)) : [];
  return (
    <Chapter id="design" stage="design" n="04" kicker="Design · craft with what already works" title={STAGES[3].title} owners={['jules']} onOpen={onOpen}>
      <Lens who="jules">Before anything is drawn, each component is judged: reuse as is, adapt, or build new.</Lens>
      {map.length > 0 ? (
        <Block title={`Component map · ${map.length}`}>
          <ul className="flex flex-col divide-y divide-line">
            {map.map((c) => (
              <li key={c.component} className="grid items-start gap-3 py-2.5 md:grid-cols-[180px_80px_minmax(0,1fr)]">
                <ComponentChip id={c.component} />
                <span className={`text-[12px] font-medium capitalize ${c.verdict === 'reuse' ? 'text-accent' : c.verdict === 'adapt' ? 'text-[#f1c45c]' : 'text-[#f5a656]'}`}>{c.verdict}</span>
                <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{c.reason}</span>
              </li>
            ))}
          </ul>
        </Block>
      ) : (
        A &&
        B && (
          <Block title="Components in play (map not drafted yet)">
            <p className="text-[12.5px] text-muted">Shared by both directions · {shared.length}</p>
            <div className="flex flex-wrap gap-1.5">
              {shared.map((c) => (
                <ComponentChip key={c} id={c} />
              ))}
            </div>
          </Block>
        )
      )}
      {DESIGNS[p.id] ? (
        <Block title="Final design · every region pinned to its reason">
          <DesignViewer d={DESIGNS[p.id]} versions={DESIGN_VERSIONS[p.id]} onBoard={async () => {
            const id = await exportToBoard(p, DESIGN_VERSIONS[p.id] ?? [{ label: 'Final', d: DESIGNS[p.id] }]);
            window.location.hash = `/board/${id}`;
          }} />
        </Block>
      ) : (
        <Pending title="Final design" body={p.chosen ? 'Direction chosen. The final screens are drawn here next, in the brand kit, with every state.' : 'The final screens are drawn after you choose a direction. Until then the wireframes in Explore are the latest design.'} />
      )}
    </Chapter>
  );
}

function Pending({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-dashed border-[#3d4747] p-6">
      <CircleDashed size={20} className="mt-0.5 shrink-0 text-muted" />
      <div className="flex flex-col gap-1">
        <span className="text-[14px] font-medium">{title} · not yet</span>
        <span className="text-[13px] leading-relaxed text-muted">{body}</span>
      </div>
    </div>
  );
}

/* ---------- 05 Deliver: the discussion as a story ---------- */

function DeliverChapter({ p, onOpen }: { p: Project; onOpen: (s: StageId, tab?: string) => void }) {
  const d = p.discussion;
  const r = (n: number) => d.rounds.find((x) => x.n === n)?.messages ?? [];
  const challenges = r(2).flatMap((m) => (m.stances ?? []).filter((s) => s.kind === 'disagree').map((s) => ({ m, s })));
  const c = d.conclusion;
  const blockers = allConcerns(p).filter((x) => x.severity === 'blocker' && x.disposition === 'open');
  return (
    <Chapter id="deliver" stage="deliver" tab="discussion" n="05" kicker="Deliver · three rounds, then a recommendation" title={STAGES[4].title} owners={['arthur']} onOpen={onOpen}>
      <Lens who="arthur">He runs the discussion: independent positions first, then a round where everyone must disagree, then a vote.</Lens>
      {d.rounds.length === 0 ? (
        <p className="text-[13.5px] text-muted">The team hasn’t discussed this yet.</p>
      ) : (
        <ol className="relative flex flex-col gap-8 border-l border-line pl-8">
          {r(1).length > 0 && (
            <Round n={1} title="Independent positions" note="Each specialist read the brief and both directions alone, without seeing the others.">
              <Quotes msgs={r(1)} />
            </Round>
          )}
          {challenges.length > 0 && (
            <Round n={2} title="The challenge" note={`${challenges.length} disagreements. Who pushed back on whom, and why:`}>
              <ul className="grid gap-3 md:grid-cols-2">
                {challenges.map(({ m, s }, i) => {
                  const to = msgAuthor(p, s.to);
                  return (
                    <li key={i} className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
                      <span className="flex items-center gap-2 text-[12.5px]">
                        <Avatar id={m.by as SpecialistId} size={24} />
                        <span className="font-medium">{nameOf(m.by)}</span>
                        <span className="text-[#f5a656]">disagrees with</span>
                        {to && to !== 'you' && <Avatar id={to} size={24} />}
                        <span className="font-medium">{to ? nameOf(to) : s.to}</span>
                      </span>
                      <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{lead(s.reason, 2)}</span>
                    </li>
                  );
                })}
              </ul>
            </Round>
          )}
          {r(3).length > 0 && (
            <Round n={3} title="Converge and vote" note="What each changed their mind on, and the vote.">
              <Quotes msgs={r(3)} vote />
            </Round>
          )}
        </ol>
      )}
      {c && (
        <div className="flex flex-col gap-5 rounded-2xl border border-accent/40 bg-[#1a201b] p-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="label-caps !text-accent">Recommendation</span>
            <span className="font-display text-[22px] font-medium">
              Direction {c.recommendation} · {p.directions.find((x) => x.id === c.recommendation)?.title}
            </span>
            <span className="tabular-nums text-[13px] text-muted">
              {Object.values(c.votes).filter((v) => v === 'A').length}–{Object.values(c.votes).filter((v) => v === 'B').length}
            </span>
          </div>
          <p className="max-w-[900px] text-[13.5px] leading-relaxed text-[#d3dad2]">{c.why}</p>
          {blockers.length > 0 && (
            <p className="flex items-center gap-2 self-start rounded-lg border border-[#6b2b2b] bg-[#2a1818] px-3 py-2 text-[12.5px] text-[#f2a3a3]">
              <TriangleAlert size={14} /> {blockers.length} blocker concern{blockers.length > 1 ? 's' : ''} still open: a majority, not consensus.
            </p>
          )}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="label-caps">What the room agreed</span>
              <ul className="flex flex-col gap-2">
                {c.agreed.map((a) => (
                  <li key={a} className="flex gap-2 text-[12.5px] leading-relaxed">
                    <Check size={13} className="mt-[3px] shrink-0 text-accent" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <span className="label-caps !text-[#f5a656]">Minority report · still disagree</span>
              <ul className="flex flex-col gap-3">
                {c.minority.map((m, i) => (
                  <li key={i} className="flex gap-2.5 text-[12.5px] leading-relaxed">
                    <Avatar id={m.by} size={24} />
                    <span>
                      <span className="font-medium">{specialist(m.by).name}: </span>
                      <span className="text-[#c9d0c8]">{m.point}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </Chapter>
  );
}

function Round({ n, title, note, children }: { n: number; title: string; note: string; children: ReactNode }) {
  return (
    <li className="relative flex flex-col gap-3">
      <span className="absolute -left-[45px] top-0 grid size-7 place-items-center rounded-full border border-line bg-canvas font-mono text-[11px] text-accent">{n}</span>
      <div className="flex flex-col gap-0.5">
        <h3 className="text-[15px] font-semibold">Round {n} · {title}</h3>
        <p className="text-[12.5px] text-muted">{note}</p>
      </div>
      {children}
    </li>
  );
}

function Quotes({ msgs, vote }: { msgs: Message[]; vote?: boolean }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {msgs.map((m) => (
        <li key={m.id} className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
          <span className="flex items-center gap-2">
            {m.by !== 'you' && <Avatar id={m.by} size={24} />}
            <span className="text-[12.5px] font-medium">{nameOf(m.by)}</span>
            {m.by !== 'you' && <span className="min-w-0 truncate text-[11.5px] text-muted">{specialist(m.by).role}</span>}
            {vote && m.vote && <span className="ml-auto shrink-0 whitespace-nowrap rounded-md bg-accent/15 px-1.5 py-0.5 font-mono text-[11px] text-accent">votes {m.vote}</span>}
          </span>
          <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{lead(m.text, 3)}</span>
          {!vote && (m.concerns?.length ?? 0) > 0 && (
            <span className="mt-auto text-[11.5px] text-muted">
              {m.concerns!.length} concern{m.concerns!.length > 1 ? 's' : ''}
              {m.concerns!.some((c) => c.severity === 'blocker') && <span className="text-[#f2a3a3]"> · incl. blocker</span>}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Outcome ---------- */

function Outcome({ p, onOpen }: { p: Project; onOpen: (s: StageId, tab?: string) => void }) {
  const c = p.discussion.conclusion;
  const chosen = p.directions.find((d) => d.id === p.chosen);
  return (
    <Chapter id="outcome" n="→" kicker="Outcome · where it ended" title={chosen ? `Direction ${chosen.id}: ${chosen.title}` : 'The decision is still yours.'} owners={[]}>
      {chosen ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-accent/40 bg-[#1c231d] p-6">
          <span className="label-caps !text-accent">Your decision</span>
          <p className="text-[14px] leading-relaxed">{p.rationale}</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-6">
          <p className="min-w-0 flex-1 text-[13.5px] leading-relaxed text-[#c9d0c8]">
            {c ? `The team recommends Direction ${c.recommendation}. The recommendation is advice: you choose in Explore, with a written reason, and the final design follows from that.` : 'The team has not concluded yet.'}
          </p>
          <button className="btn btn-primary" onClick={() => onOpen('explore', 'review')}>
            Make the decision <ArrowRight size={14} />
          </button>
        </div>
      )}
      {c && c.openQuestions.length > 0 && (
        <Block title={`Still open for the PM · ${c.openQuestions.length}`}>
          <ul className="flex flex-col gap-2">
            {c.openQuestions.map((q) => (
              <li key={q} className="text-[13px] leading-relaxed text-[#c9d0c8]">
                {q}
              </li>
            ))}
          </ul>
        </Block>
      )}
      {p.decisions.length > 0 && (
        <Block title="Decision trail">
          <ol className="flex flex-col divide-y divide-line">
            {p.decisions.map((d) => (
              <li key={d.id} className="flex flex-col gap-0.5 py-2.5">
                <span className="text-[12px] text-muted">
                  {fmtDate(d.at)} · {STAGES.find((s) => s.id === d.stage)?.name} · {d.question}
                </span>
                <span className="text-[13px] font-medium">{d.choice}</span>
                <span className="text-[12.5px] text-[#c9d0c8]">{d.rationale}</span>
              </li>
            ))}
          </ol>
        </Block>
      )}
      <p className="flex items-center gap-2 text-[12px] text-muted">
        <span className="flex -space-x-1.5">
          {SPECIALISTS.map((s) => (
            <Avatar key={s.id} id={s.id} size={24} />
          ))}
        </span>
        Six perspectives, one shared context. Every section links back to the stage where the work lives.
      </p>
    </Chapter>
  );
}

/* ---------- backing: laws, guidelines, products, evidence ---------- */

const BACKING_META: Record<Backing['kind'], { label: string; icon: typeof Scale; tone: string }> = {
  law: { label: 'UX law', icon: Scale, tone: 'text-[#b9a6f5] border-[#4b4070] bg-[#221e33]' },
  guideline: { label: 'Guideline', icon: BookMarked, tone: 'text-[#8fc7f0] border-[#2f4b63] bg-[#18232d]' },
  product: { label: 'In a real product', icon: Landmark, tone: 'text-[#f1c45c] border-[#5c4a22] bg-[#2a2416]' },
  evidence: { label: 'Evidence', icon: FlaskConical, tone: 'text-accent border-[#42523b] bg-[#1c231d]' },
};

/** Resolves a backing ref to a link: Guidelines article/section, a finding id, or a url. */
function backingHref(b: Backing, p: Project): { href: string; external: boolean } | null {
  if (b.ref.startsWith('#/')) return { href: b.ref, external: false };
  if (b.kind === 'law' || (b.kind === 'guideline' && !/^https?:/.test(b.ref))) return { href: `#/guidelines/${b.ref}`, external: false };
  if (/^f\d+$/.test(b.ref)) {
    const src = p.define.findings.find((f) => f.id === b.ref)?.source;
    return src && /^https?:/.test(src) ? { href: src, external: true } : null;
  }
  return /^https?:/.test(b.ref) ? { href: b.ref, external: true } : null;
}

function BackingCard({ b, p }: { b: Backing; p: Project }) {
  const m = BACKING_META[b.kind];
  const Icon = m.icon;
  const link = backingHref(b, p);
  const finding = /^f\d+$/.test(b.ref) ? p.define.findings.find((f) => f.id === b.ref) : undefined;
  const body = (
    <>
      {b.image && <img src={b.image} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-md border border-line object-cover object-top" />}
      <span className={`inline-flex items-center gap-1.5 self-start rounded-md border px-1.5 py-[3px] text-[10.5px] font-semibold uppercase tracking-[0.1em] ${m.tone}`}>
        <Icon size={11} /> {m.label}
      </span>
      <span className="flex items-start gap-1 text-[13px] font-medium leading-snug">
        {b.label}
        {link && <ArrowUpRight size={12} className="mt-[3px] shrink-0 text-muted" />}
      </span>
      <span className="text-[12px] leading-relaxed text-[#c9d0c8]">{b.applies}</span>
      {finding && <span className="text-[11px] text-muted">From Kai’s research · {finding.id}{finding.kind === 'assumption' ? ' · an assumption, not proven' : ''}</span>}
    </>
  );
  const cls = 'flex flex-col gap-2 rounded-xl border border-line bg-canvas p-3';
  return link ? (
    <a href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noreferrer' : undefined} className={`${cls} transition-colors hover:border-[#4a5a4c]`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** "Structure taken from …" under a wireframe. */
function Inspiration({ b, p }: { b: Backing; p: Project }) {
  const link = backingHref(b, p);
  return (
    <a href={link?.href} target={link?.external ? '_blank' : undefined} rel="noreferrer" className="flex w-[244px] flex-col gap-1.5 rounded-xl border border-dashed border-[#4a5352] p-2.5 transition-colors hover:border-[#6a7a6c]">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">Inspired by</span>
      {b.image && <img src={b.image} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-md object-cover object-top" />}
      <span className="text-[12px] font-medium leading-snug">{b.label}</span>
      <span className="text-[11.5px] leading-snug text-muted">{b.applies}</span>
    </a>
  );
}

/* ---------- Why: each decision, its argument and its backing ---------- */

function WhyChapter({ p }: { p: Project }) {
  const ds = p.story?.decisions ?? [];
  const stale = p.story && p.story.writtenOnVersion < p.contextVersion;
  return (
    <Chapter id="why" n="?" kicker="Why · the logic behind each decision" title="What we decided, and what it stands on." owners={[]}>
      <p className="max-w-[860px] text-[14px] leading-relaxed text-[#c9d0c8]">
        Every decision names who proposed it, the argument, who pushed back and how that ended, and what backs it: a UX law, a platform guideline, a real product or Kai’s evidence. Laws and guidelines open the matching section of Form’s Guidelines.
      </p>
      {stale && (
        <p className="flex items-center gap-2 self-start rounded-lg border border-[#6a4620] bg-[#1f1b16] px-3 py-2 text-[12.5px] text-[#f5a656]">
          <TriangleAlert size={14} /> Written on brief v{p.story!.writtenOnVersion}; the brief is now v{p.contextVersion}. Ask the team to rewrite it.
        </p>
      )}
      {ds.length === 0 ? (
        <Pending title="Decision logic" body="Written by the team after the discussion concludes. Ask Claude Code to “write the storyboard decisions” for this project." />
      ) : (
        <ol className="flex flex-col gap-5">
          {ds.map((d, i) => (
            <Decision key={d.id} d={d} n={i + 1} p={p} />
          ))}
        </ol>
      )}
    </Chapter>
  );
}

function Decision({ d, n, p }: { d: StoryDecision; n: number; p: Project }) {
  const by = d.proposedBy === 'you' ? { name: 'You', role: 'from an Iris study' } : specialist(d.proposedBy);
  return (
    <li className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6">
      <header className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <span className="font-mono text-[12px] leading-[26px] text-muted">D{n}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[12.5px] text-muted">
            {STAGES.find((s) => s.id === d.stage)?.name} · {d.question}
          </span>
          <h3 className="font-display text-[19px] font-medium leading-snug tracking-[-0.015em]">{d.choice}</h3>
        </div>
      </header>
      <div className={`grid gap-6 ${d.wireframe ? 'lg:grid-cols-[minmax(0,1fr)_auto]' : ''}`}>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex gap-3">
            {d.proposedBy === 'you' ? <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-[12px] font-semibold text-on-accent">You</span> : <Avatar id={d.proposedBy} size={32} />}
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[12.5px]">
                <span className="font-medium">{by.name}</span> <span className="text-muted">proposed it · {by.role}</span>
              </span>
              <p className="text-[13px] leading-relaxed text-[#d3dad2]">{d.argument}</p>
            </div>
          </div>
          {d.challenges?.map((c, i) => (
            <div key={i} className="ml-5 flex gap-3 border-l border-[#5c4a22] pl-4">
              <Avatar id={c.by} size={24} />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-[12.5px]">
                  <span className="font-medium">{specialist(c.by).name}</span> {c.by === d.proposedBy ? <span className="text-muted">revised it</span> : <span className="text-[#f5a656]">pushed back</span>}
                </span>
                <p className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{c.point}</p>
                {c.outcome && <p className="text-[12px] leading-relaxed text-muted">→ {c.outcome}</p>}
              </div>
            </div>
          ))}
          {d.rejected && (
            <p className="flex gap-2 text-[12.5px] leading-relaxed text-muted">
              <Minus size={13} className="mt-[3px] shrink-0 text-[#f5a656]" />
              <span>
                <span className="text-[#c6cec3]">Not chosen: </span>
                {d.rejected}
              </span>
            </p>
          )}
        </div>
        {d.wireframe && <WireWithInspiration s={d.wireframe} p={p} />}
      </div>
      {d.backing.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <span className="label-caps">What backs it · {d.backing.length}</span>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {d.backing.map((b, i) => (
              <BackingCard key={i} b={b} p={p} />
            ))}
          </div>
        </div>
      )}
    </li>
  );
}

function WireWithInspiration({ s, p }: { s: WireScreen; p: Project }) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">Rough wireframe</span>
        <WireCard s={s} n={1} state="default" />
      </div>
      {s.inspiredBy && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-transparent" aria-hidden>
            .
          </span>
          <Inspiration b={s.inspiredBy} p={p} />
        </div>
      )}
    </div>
  );
}

/* ---------- 00 critique: the design you brought ---------- */

function CritiqueChapter({ p }: { p: Project }) {
  const shot = p.existingScreen;
  const issues = p.critique?.issues ?? [];
  const [activeIssue, setActiveIssue] = useState<number | undefined>();
  const [show, setShow] = useState<'all' | 'blocker' | 'keep' | SpecialistId>('all');
  const visible = issues.map((x, i) => ({ x, i })).filter(({ x }) => show === 'all' || (show === 'keep' ? x.keep : show === 'blocker' ? x.severity === 'blocker' && !x.keep : x.by === show));
  const sev = { blocker: 'text-[#f2a3a3] border-[#6b2b2b] bg-[#2a1818]', major: 'text-[#f5a656] border-[#6a4620] bg-[#1f1b16]', minor: 'text-muted border-line bg-canvas' } as const;
  return (
    <Chapter id="critique" n="00" kicker="The design you brought" title="What works, what doesn’t, and why." owners={['maya', 'kai', 'arjun', 'elena', 'jules', 'arthur']}>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="flex flex-col items-center gap-2 lg:sticky lg:top-6">
          {shot?.image ? (
            <ShotFrame src={shot.image} url={shot.url} pins={issues.flatMap((x, i) => (x.box ? [{ n: i + 1, box: x.box, keep: x.keep }] : []))} active={activeIssue} onPin={setActiveIssue} />
          ) : (
            <div className="grid aspect-[16/10] place-items-center rounded-xl border border-dashed border-line text-[13px] text-muted">No screenshot, only a link</div>
          )}
          {shot?.url && (
            <a href={shot.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 self-start text-[12.5px] text-accent hover:underline">
              {shot.url.replace(/^https?:\/\//, '').slice(0, 60)} <ArrowUpRight size={12} />
            </a>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <span className="label-caps">Issues the team found · {issues.length}</span>
          {issues.length > 0 && (
            <select className="field h-9" value={show} onChange={(e) => setShow(e.target.value as typeof show)} aria-label="Filter issues">
              <option value="all">Everything · {issues.length}</option>
              <option value="blocker">Blockers · {issues.filter((x) => x.severity === 'blocker' && !x.keep).length}</option>
              <option value="keep">Worth keeping · {issues.filter((x) => x.keep).length}</option>
              {SPECIALISTS.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name} · {issues.filter((x) => x.by === sp.id).length}
                </option>
              ))}
            </select>
          )}
          {issues.length === 0 ? (
            <p className="text-[13px] leading-relaxed text-muted">The critique is queued. Each issue will name where on the screen it is, who raised it, what backs it, and what the better version does instead.</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {visible.map(({ x, i }) => (
                <li key={x.id} id={`issue-${i + 1}`} onClick={() => setActiveIssue(i + 1)} className={`flex cursor-pointer flex-col gap-2 rounded-xl border bg-surface p-4 ${activeIssue === i + 1 ? 'border-accent/60' : x.keep ? 'border-[#2f5a37]' : 'border-line'}`}>
                  <span className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="font-mono text-muted">{i + 1}</span>
                    <span className={`rounded-md border px-1.5 py-[2px] text-[10.5px] font-semibold uppercase tracking-[0.1em] ${x.keep ? 'border-[#2f5a37] bg-[#18261b] text-accent' : sev[x.severity]}`}>{x.keep ? 'keep' : x.severity}</span>
                    <span className="font-medium">{x.area}</span>
                    <span className="ml-auto flex items-center gap-1.5 text-muted">
                      <Avatar id={x.by} size={24} /> {specialist(x.by).name}
                    </span>
                  </span>
                  <p className="text-[13px] leading-relaxed">{x.issue}</p>
                  <p className="text-[12.5px] leading-relaxed text-[#c9d0c8]">
                    <span className="text-accent">Better: </span>
                    {x.fix}
                  </p>
                  {x.backing.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {x.backing.map((b, k) => {
                        const link = backingHref(b, p);
                        const M = BACKING_META[b.kind];
                        return (
                          <a key={k} href={link?.href} target={link?.external ? '_blank' : undefined} rel="noreferrer" title={b.applies} className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-[3px] text-[11px] ${M.tone}`}>
                            <M.icon size={11} /> {b.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </Chapter>
  );
}

/**
 * The design under critique, in a device frame that fits its shape: a phone for portrait
 * screenshots, a browser window for wide ones. Fixed height, scrolls inside, click for full size.
 */
function ShotFrame({ src, url, pins = [], active, onPin }: { src: string; url?: string; pins?: { n: number; box: { x: number; y: number; w: number; h: number }; keep?: boolean }[]; active?: number; onPin?: (n: number) => void }) {
  const [shape, setShape] = useState<'phone' | 'browser' | null>(null);
  const [full, setFull] = useState(false);
  const img = (
    <img
      src={src}
      alt="The design under critique"
      className="block w-full"
      onLoad={(e) => setShape(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.15 ? 'phone' : 'browser')}
    />
  );
  const open = (
    <div className="relative">
      <button type="button" onClick={() => setFull(true)} className="block w-full cursor-zoom-in text-left" aria-label="Open the screenshot full size">
        {img}
      </button>
      {pins.filter((p) => p.n === active).map((p) => (
        <span key={p.n}>
          {active === p.n && <span className="pointer-events-none absolute rounded border-2 border-[#9be26b] bg-[#9be26b]/10" style={{ left: `${p.box.x}%`, top: `${p.box.y}%`, width: `${p.box.w}%`, height: `${p.box.h}%` }} />}
          <button
            type="button"
            onClick={() => onPin?.(p.n)}
            aria-label={`Issue ${p.n}`}
            className={`absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[10px] font-bold shadow ${active === p.n ? 'border-[#1b2614] bg-[#c5f48b] text-[#1b2614]' : p.keep ? 'border-white bg-[#2f6b3c] text-white' : 'border-white bg-[#1b2614] text-white'}`}
            style={{ left: `${p.box.x}%`, top: `${p.box.y}%` }}
          >
            {p.n}
          </button>
        </span>
      ))}
    </div>
  );
  return (
    <>
      {shape === 'browser' ? (
        <div className="w-full overflow-hidden rounded-xl border border-[#3a4242] bg-[#222828] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-2 border-b border-[#3a4242] px-3 py-2">
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#4a5352]" />
              <span className="size-2.5 rounded-full bg-[#4a5352]" />
              <span className="size-2.5 rounded-full bg-[#4a5352]" />
            </span>
            <span className="mx-auto max-w-[70%] truncate rounded-md bg-canvas px-3 py-0.5 text-[11px] text-muted">{url ? url.replace(/^https?:\/\//, '') : 'Screenshot'}</span>
          </div>
          <div className="max-h-[640px] overflow-y-auto">{open}</div>
        </div>
      ) : (
        // phone, and the frame shown while the image measures itself
        <div className="w-[300px] rounded-[40px] border border-[#3a4242] bg-[#0e1111] p-2.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]">
          <div className="relative max-h-[600px] overflow-y-auto rounded-[30px] bg-canvas [scrollbar-width:none]">{open}</div>
        </div>
      )}
      <span className="text-[11.5px] text-muted">Scroll inside the frame · click for full size</span>
      {full &&
        createPortal(
          <div className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-black/80 p-6" onClick={() => setFull(false)} onKeyDown={(e) => e.key === 'Escape' && setFull(false)} role="dialog" aria-label="Screenshot, full size" tabIndex={-1} ref={(el) => el?.focus()}>
            <img src={src} alt="The design under critique, full size" className="max-h-[92vh] max-w-full rounded-lg object-contain" />
          </div>,
          document.body,
        )}
    </>
  );
}
