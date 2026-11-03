import { Fragment, useId, useState } from 'react';
import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import type { Direction, Project, WireScreen } from '../types';
import { allConcerns, queue, record } from '../helpers';
import { ConcernCard, setConcern } from '../Concerns';
import { SectionTitle, Waiting } from '../ui';
import type { StageProps } from '../Workspace';

/** which direction the owner is inspecting, kept across tab switches */
const viewedDir = new Map<string, 'A' | 'B'>();

export function ExploreStage({ p, update, tab, setTab }: StageProps) {
  const [view, setViewState] = useState<'A' | 'B'>(() => viewedDir.get(p.id) ?? p.chosen ?? 'A');
  const setView = (v: 'A' | 'B') => {
    viewedDir.set(p.id, v);
    setViewState(v);
  };
  const ready = p.stages.define.status === 'approved';
  const queued = p.requests.some((r) => r.kind === 'directions');
  if (p.directions.length === 0 && tab !== 'review')
    return (
      <Waiting
        title="No directions yet."
        action={
          ready && !queued ? (
            <button
              className="btn"
              onClick={() =>
                update(
                  (d) => {
                    queue(d, 'directions');
                    d.stages.explore = { status: 'working' };
                  },
                  { now: true },
                )
              }
            >
              Ask Arjun and Elena for two directions
            </button>
          ) : null
        }
      >
        {!ready ? 'Arjun and Elena start once you approve the definition.' : queued ? 'Queued — their two directions arrive when Claude Code runs it.' : ''} They always bring two genuinely different directions, built from real Form components, with every screen’s empty, loading, error and permission states.
      </Waiting>
    );
  if (tab === 'flow') return <Flow p={p} view={view} setView={setView} />;
  if (tab === 'review') return <Review p={p} update={update} />;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
        {p.directions.map((d) => (
          <DirectionCard key={d.id} d={d} chosen={p.chosen === d.id} onFlow={() => (setView(d.id), setTab('flow'))} />
        ))}
      </div>
      {p.directions.length === 2 && <Compare a={p.directions[0]} b={p.directions[1]} />}
    </div>
  );
}

export function ComponentChip({ id }: { id: string }) {
  return (
    <a href={`#/library?q=${encodeURIComponent(id)}`} target="_blank" rel="noreferrer" className="inline-flex h-6 items-center rounded-md border border-line bg-canvas px-2 font-mono text-[11px] text-[#b9c2b6] transition-colors hover:border-accent/50 hover:text-accent" title={`Open ${id} in the Library`}>
      {id}
    </a>
  );
}

function DirectionCard({ d, chosen, onFlow }: { d: Direction; chosen: boolean; onFlow: () => void }) {
  return (
    <article className={`flex flex-col gap-4 rounded-2xl border p-6 ${chosen ? 'border-accent/55 bg-[#1c231d]' : 'border-line bg-surface'}`}>
      <span className={`label-caps ${chosen ? '!text-accent' : ''}`}>
        Direction {d.id}
        {chosen && ' · Chosen'}
      </span>
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-[20px] font-medium tracking-[-0.015em]">{d.title}</h3>
        <p className="text-[13.5px] leading-relaxed text-muted">{d.summary}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        <ul className="flex flex-col gap-2" aria-label="Pros">
          {d.pros.map((x) => (
            <li key={x} className="flex gap-2 text-[12.5px] leading-relaxed text-ink">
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
      <div className="flex flex-wrap gap-1.5">
        {d.components.map((c) => (
          <ComponentChip key={c} id={c} />
        ))}
      </div>
      <button className="btn mt-auto self-start" onClick={onFlow}>
        Inspect the wireframe flow · {d.screens.length} screens <ArrowRight size={14} />
      </button>
    </article>
  );
}

function Compare({ a, b }: { a: Direction; b: Direction }) {
  const rows: [string, string, string][] = [
    ['Screens', `${a.screens.length}`, `${b.screens.length}`],
    ['Components', `${a.components.length}`, `${b.components.length}`],
    ['States specified', `${a.screens.reduce((n, s) => n + Object.keys(s.states ?? {}).length, 0)}`, `${b.screens.reduce((n, s) => n + Object.keys(s.states ?? {}).length, 0)}`],
  ];
  return (
    <table className="w-full overflow-hidden rounded-xl border border-line text-left text-[12.5px]">
      <thead className="bg-surface text-muted">
        <tr>
          <th className="px-4 py-2.5 font-medium">At a glance</th>
          <th className="px-4 py-2.5 font-medium">A · {a.title}</th>
          <th className="px-4 py-2.5 font-medium">B · {b.title}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, x, y]) => (
          <tr key={k} className="border-t border-line">
            <td className="px-4 py-2.5 text-muted">{k}</td>
            <td className="px-4 py-2.5 tabular-nums">{x}</td>
            <td className="px-4 py-2.5 tabular-nums">{y}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const STATES = ['default', 'empty', 'loading', 'error', 'permission', 'success'] as const;
export type WState = (typeof STATES)[number];

function Flow({ p, view, setView }: { p: Project; view: 'A' | 'B'; setView: (v: 'A' | 'B') => void }) {
  const [state, setState] = useState<WState>('default');
  const d = p.directions.find((x) => x.id === view) ?? p.directions[0];
  const missing = state === 'default' ? 0 : d.screens.filter((s) => !s.states?.[state]).length;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="seg-group" role="radiogroup" aria-label="Direction">
          {p.directions.map((x) => (
            <button key={x.id} role="radio" aria-checked={view === x.id} data-active={view === x.id} className="seg" onClick={() => setView(x.id)}>
              {x.id} · {x.title}
              {p.chosen === x.id && <Check size={12} className="text-accent" />}
            </button>
          ))}
        </div>
        <div className="seg-group" role="radiogroup" aria-label="Screen state">
          {STATES.map((s) => (
            <button key={s} role="radio" aria-checked={state === s} data-active={state === s} className="seg capitalize" onClick={() => setState(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      {missing > 0 && (
        <p className="text-[12.5px] text-[#f5a656]">
          {missing} of {d.screens.length} screens have no {state} state specified — a gap to raise before approval.
        </p>
      )}
      <div className="-mx-7 overflow-x-auto pb-2 pl-7">
        <ol className="flex min-w-max items-stretch gap-0">
          {d.screens.map((s, k) => (
            <Fragment key={s.id}>
              {k > 0 && (
                <li aria-hidden className="grid w-10 shrink-0 place-items-center text-muted">
                  <ArrowRight size={16} />
                </li>
              )}
              <li>
                <WireCard s={s} n={k + 1} state={state} />
              </li>
            </Fragment>
          ))}
          <li aria-hidden className="w-7 shrink-0" />
        </ol>
      </div>
    </div>
  );
}

export function WireCard({ s, n, state }: { s: WireScreen; n: number; state: WState }) {
  const note = state === 'default' ? null : s.states?.[state];
  return (
    <article className="flex h-full w-[244px] flex-col overflow-hidden rounded-xl border border-[#3a4242] bg-[#1a1f1f]" aria-label={`Screen ${n}: ${s.name}`}>
      <header className="flex items-center gap-2 border-b border-[#3a4242] bg-[#222828] px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          <span className="size-1.5 rounded-full bg-[#4a5352]" />
          <span className="size-1.5 rounded-full bg-[#4a5352]" />
          <span className="size-1.5 rounded-full bg-[#4a5352]" />
        </span>
        <span className="truncate text-[12px] font-medium text-[#d5dbd4]">{s.name}</span>
        <span className="ml-auto font-mono text-[10px] text-muted">0{n}</span>
      </header>
      <div className="relative flex flex-1 flex-col gap-2 p-3">
        {s.purpose && <p className="pb-1 text-[11.5px] leading-snug text-muted">{s.purpose}</p>}
        {s.blocks.map((b, k) => (
          <div key={k} className={`wire-block flex min-h-[34px] items-center justify-between gap-2 rounded-md px-2.5 py-1.5 ${state !== 'default' ? 'opacity-35' : ''}`}>
            <span className="text-[11.5px] text-[#c2c9c1]">{b.label}</span>
            {b.component && <span className="shrink-0 rounded bg-[#2e3535] px-1.5 py-[2px] font-mono text-[9.5px] text-[#a9b4a6]">{b.component}</span>}
          </div>
        ))}
        {state !== 'default' && (
          <div className="absolute inset-x-3 bottom-3 top-3 grid place-items-center">
            <div className={`w-full rounded-lg border px-3 py-3 text-center text-[12px] leading-snug ${note ? 'border-[#505a59] bg-[#232a2a] text-[#dfe5de]' : 'border-dashed border-[#6a4620] bg-[#1f1b16] text-[#f5a656]'}`}>
              <span className="mb-1 block text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted">{state}</span>
              {note ?? 'Not specified'}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function Review({ p, update }: { p: Project; update: StageProps['update'] }) {
  const [pick, setPick] = useState<'A' | 'B' | undefined>(p.chosen);
  const [why, setWhy] = useState(p.rationale ?? '');
  const [editing, setEditing] = useState(!p.chosen);
  const rid = useId();
  const concerns = allConcerns(p);
  const can = p.directions.length >= 2;
  const save = () => {
    if (!pick || !why.trim()) return;
    update(
      (d) => {
        d.chosen = pick;
        d.rationale = why.trim();
        const dir = d.directions.find((x) => x.id === pick);
        record(d, { stage: 'explore', question: 'Which direction moves into design?', choice: `Direction ${pick}${dir ? ` · ${dir.title}` : ''}`, rationale: why.trim() });
      },
      { now: true },
    );
    setEditing(false);
  };
  return (
    <div className="flex flex-col gap-7">
      <section className="flex flex-col gap-3">
        <SectionTitle>Your decision</SectionTitle>
        {!can ? (
          <Waiting title="Two directions are needed before you can choose." />
        ) : !editing && p.chosen ? (
          <div className="flex items-start gap-4 rounded-xl border border-accent/40 bg-[#1c231d] p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-display text-[17px] font-semibold text-on-accent">{p.chosen}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-[14px] font-medium">Direction {p.chosen} · {p.directions.find((x) => x.id === p.chosen)?.title}</span>
              <span className="text-[13px] leading-relaxed text-muted">{p.rationale}</span>
            </div>
            <button className="btn" onClick={() => setEditing(true)}>
              Change
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Direction">
              {p.directions.map((d) => (
                <button key={d.id} role="radio" aria-checked={pick === d.id} onClick={() => setPick(d.id)} className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${pick === d.id ? 'border-accent/60 bg-accent/[0.07]' : 'border-line hover:bg-hover'}`}>
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full font-display text-[13px] font-semibold ${pick === d.id ? 'bg-accent text-on-accent' : 'bg-hover text-muted'}`}>{d.id}</span>
                  <span className="text-[13px] font-medium">{d.title}</span>
                </button>
              ))}
            </div>
            <label htmlFor={rid} className="text-[12.5px] font-medium">
              Why this one? <span className="font-normal text-muted">Required — it goes on the decision record</span>
            </label>
            <textarea id={rid} className="field h-auto resize-y py-2 leading-relaxed" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="The tradeoff you are accepting and why it is right for this brief" />
            <div className="flex items-center gap-2">
              <button className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!pick || !why.trim()} onClick={save}>
                Record decision
              </button>
              {p.chosen && (
                <button className="btn" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              )}
              {(!pick || !why.trim()) && <span className="text-[12px] text-muted">{!pick ? 'Choose a direction.' : 'Write the rationale.'}</span>}
            </div>
          </div>
        )}
      </section>
      <section className="flex flex-col gap-3">
        <SectionTitle>Concerns from the discussion · {concerns.length}</SectionTitle>
        {concerns.length === 0 ? (
          <Waiting title="No concerns raised yet.">Concerns come from the expert discussion in Deliver. Blockers must be accepted, deferred with a reason or resolved before this stage can be approved.</Waiting>
        ) : (
          <div className="flex flex-col gap-3">
            {concerns.map((c) => (
              <ConcernCard key={c.id} c={c} onChange={(fn) => update((d) => setConcern(d, c.id, fn))} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
