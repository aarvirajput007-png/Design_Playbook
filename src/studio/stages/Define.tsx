import { OPERATIONS, TECHNIQUES } from '../../iris/taxonomy';
import { useId, useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import type { Finding, Project } from '../types';
import { isUrl, queue, uid } from '../helpers';
import { SectionTitle, Waiting } from '../ui';
import type { StageProps } from '../Workspace';

export function DefineStage({ p, update, tab }: StageProps) {
  const ready = p.stages.brief.status === 'approved';
  const queued = p.requests.some((r) => r.kind === 'define');
  const ask = () =>
    update(
      (d) => {
        queue(d, 'define');
        d.stages.define = { status: 'working' };
      },
      { now: true },
    );
  const askBtn = ready && !queued && p.stages.define.status !== 'working' ? <button className="btn" onClick={ask}>Ask Kai to define it</button> : null;
  const wait = !ready ? 'Kai starts once you approve the brief.' : queued ? 'Queued — Kai’s definition arrives when Claude Code runs it.' : 'Nothing here yet.';

  if (tab === 'constellation' || (!tab && p.constellation)) return p.constellation ? <Constellation p={p} /> : <Waiting title="No constellation yet.">{wait}</Waiting>;
  if (tab === 'journey') return <Journey p={p} update={update} wait={wait} />;
  if (tab === 'screens') return <Screens p={p} update={update} wait={wait} />;
  return <Evidence p={p} update={update} wait={wait} askBtn={askBtn} />;
}

type U = StageProps['update'];

function SourceView({ s }: { s?: string }) {
  if (!s) return <span className="text-[11.5px] italic text-[#f5a656]">No source</span>;
  if (isUrl(s))
    return (
      <a href={s} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-[11.5px] text-accent hover:underline">
        <span className="truncate">{s.replace(/^https?:\/\/(www\.)?/, '')}</span> <ArrowUpRight size={11} className="shrink-0" />
      </a>
    );
  return <span className="truncate text-[11.5px] text-muted">{s}</span>;
}

function Evidence({ p, update, wait, askBtn }: { p: Project; update: U; wait: string; askBtn: React.ReactNode }) {
  const ev = p.define.findings.filter((f) => f.kind === 'evidence');
  const as = p.define.findings.filter((f) => f.kind === 'assumption');
  const remove = (id: string) => update((d) => void (d.define.findings = d.define.findings.filter((f) => f.id !== id)));
  const verify = (id: string) => update((d) => void (d.define.findings.find((f) => f.id === id)!.kind = 'evidence'));
  const row = (f: Finding) => (
    <li key={f.id} className="group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b border-line px-4 py-3.5 last:border-0">
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-[13.5px] leading-relaxed text-ink">
          {f.kind === 'assumption' && <span className="mr-2 inline-flex h-[18px] items-center rounded border border-[#6a4620] px-1.5 align-[1px] text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#f5a656]">Unverified</span>}
          {f.text}
        </p>
        <SourceView s={f.source} />
      </div>
      <div className="flex items-center gap-1 opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        {f.kind === 'assumption' && (
          <button className="btn h-7 px-2 text-[11.5px]" onClick={() => verify(f.id)} title="You confirmed this with a source">
            Mark verified
          </button>
        )}
        <button className="icon-btn !size-7" aria-label="Remove finding" onClick={() => remove(f.id)}>
          <X size={14} />
        </button>
      </div>
    </li>
  );
  return (
    <div className="flex flex-col gap-6">
      {p.define.findings.length === 0 && <Waiting title="No findings yet." action={askBtn}>{wait} Evidence must carry a source; anything unproven is labelled an assumption.</Waiting>}
      {ev.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <SectionTitle>Evidence · {ev.length}</SectionTitle>
          <ul className="rounded-xl border border-line bg-surface">{ev.map(row)}</ul>
        </section>
      )}
      {as.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <SectionTitle>Assumptions to validate · {as.length}</SectionTitle>
          <ul className="rounded-xl border border-[#4a3a22] bg-[#1f1c17]">{as.map(row)}</ul>
        </section>
      )}
      <AddFinding onAdd={(f) => update((d) => void d.define.findings.push(f))} />
    </div>
  );
}

function AddFinding({ onAdd }: { onAdd: (f: Finding) => void }) {
  const [text, setText] = useState('');
  const [source, setSource] = useState('');
  const [kind, setKind] = useState<Finding['kind']>('evidence');
  const t = useId();
  const s = useId();
  const add = () => {
    if (!text.trim()) return;
    onAdd({ id: uid('f-'), kind: kind === 'evidence' && !source.trim() ? 'assumption' : kind, text: text.trim(), source: source.trim() || undefined });
    setText('');
    setSource('');
  };
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-dashed border-line p-4">
      <span className="text-[12.5px] font-medium">Add a finding</span>
      <div className="grid grid-cols-[auto_minmax(0,2fr)_minmax(0,1fr)_auto] gap-2 max-lg:grid-cols-1">
        <div className="seg-group" role="radiogroup" aria-label="Kind">
          {(['evidence', 'assumption'] as const).map((k) => (
            <button key={k} role="radio" aria-checked={kind === k} data-active={kind === k} className="seg" onClick={() => setKind(k)}>
              {k === 'evidence' ? 'Evidence' : 'Assumption'}
            </button>
          ))}
        </div>
        <label htmlFor={t} className="sr-only">Finding</label>
        <input id={t} className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="What is true, or what we believe" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <label htmlFor={s} className="sr-only">Source</label>
        <input id={s} className="field" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source: URL, component, person" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn h-9" onClick={add} disabled={!text.trim()}>
          <Plus size={14} /> Add
        </button>
      </div>
      {kind === 'evidence' && text.trim() && !source.trim() && <span className="text-[11.5px] text-[#f5a656]">Without a source this is saved as an assumption.</span>}
    </div>
  );
}

function Journey({ p, update, wait }: { p: Project; update: U; wait: string }) {
  const [step, setStep] = useState('');
  const add = () => {
    if (!step.trim()) return;
    update((d) => void d.define.journey.push(step.trim()));
    setStep('');
  };
  return (
    <div className="flex flex-col gap-5">
      {p.define.journey.length === 0 ? (
        <Waiting title="No journey mapped yet.">{wait} The journey should include alternate paths, not only the happy one.</Waiting>
      ) : (
        <ol className="relative flex flex-col">
          {p.define.journey.map((j, k) => (
            <li key={k} className="group relative flex gap-4 pb-4 last:pb-0">
              {k < p.define.journey.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%-20px)] w-px bg-line" aria-hidden />}
              <span className="z-[1] grid size-7 shrink-0 place-items-center rounded-full border border-line bg-surface font-mono text-[11px] text-muted">{k + 1}</span>
              <p className="flex-1 pt-1 text-[13.5px] leading-relaxed text-ink">{j}</p>
              <button className="icon-btn !size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label={`Remove step ${k + 1}`} onClick={() => update((d) => void d.define.journey.splice(k, 1))}>
                <X size={14} />
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="flex gap-2">
        <input aria-label="New journey step" className="field" value={step} onChange={(e) => setStep(e.target.value)} placeholder="Add a step — e.g. “If the quote is stale, the user sees …”" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn h-9" onClick={add} disabled={!step.trim()}>
          <Plus size={14} /> Add step
        </button>
      </div>
    </div>
  );
}

function Screens({ p, update, wait }: { p: Project; update: U; wait: string }) {
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const add = () => {
    if (!name.trim()) return;
    update((d) => void d.define.screens.push({ id: `S-${String(Math.max(0, ...d.define.screens.map((x) => parseInt(x.id.replace(/\D/g, '')) || 0)) + 1).padStart(2, '0')}`, name: name.trim(), purpose: purpose.trim() }));
    setName('');
    setPurpose('');
  };
  return (
    <div className="flex flex-col gap-5">
      {p.define.screens.length === 0 ? (
        <Waiting title="No screens in the inventory yet.">{wait}</Waiting>
      ) : (
        <table className="w-full overflow-hidden rounded-xl border border-line text-left text-[13px]">
          <thead className="bg-surface text-[11.5px] text-muted">
            <tr>
              <th className="w-20 px-4 py-2.5 font-medium">ID</th>
              <th className="w-[30%] px-4 py-2.5 font-medium">Screen</th>
              <th className="px-4 py-2.5 font-medium">Purpose</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {p.define.screens.map((s) => (
              <tr key={s.id} className="group border-t border-line">
                <td className="px-4 py-3 font-mono text-[11.5px] text-muted">{s.id}</td>
                <td className="px-4 py-3 font-medium text-ink">{s.name}</td>
                <td className="px-4 py-3 text-muted">{s.purpose}</td>
                <td className="pr-2">
                  <button className="icon-btn !size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label={`Remove ${s.name}`} onClick={() => update((d) => void (d.define.screens = d.define.screens.filter((x) => x.id !== s.id)))}>
                    <X size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-2">
        <input aria-label="Screen name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Screen name" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <input aria-label="Screen purpose" className="field" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="What it is for" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn h-9" onClick={add} disabled={!name.trim()}>
          <Plus size={14} /> Add screen
        </button>
      </div>
    </div>
  );
}

/* Kai's constellation: for each intent, the techniques that matter and the real references showing them */
function Constellation({ p }: { p: StageProps['p'] }) {
  const c = p.constellation!;
  const T = (id: string) => TECHNIQUES.find((t) => t.id === id);
  return (
    <div className="flex flex-col gap-6">
      <p className="font-display text-[19px] font-medium leading-snug">{c.focus}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {OPERATIONS.filter((o) => c.techniques.some((t) => t.intent === o.id)).map((o) => (
          <div key={o.id} className="flex flex-col gap-2 rounded-xl border bg-surface p-4" style={{ borderColor: `${o.colour}55` }}>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: o.colour }}>
              {o.name}
            </span>
            {c.techniques
              .filter((t) => t.intent === o.id)
              .map((t) => (
                <div key={t.tech} className="flex flex-col gap-0.5">
                  <a href={`#/iris/${T(t.tech)?.op}/${t.tech}`} target="_blank" rel="noreferrer" className="text-[13.5px] font-medium hover:text-accent">
                    {T(t.tech)?.name ?? t.tech} ↗
                  </a>
                  <span className="text-[12.5px] leading-relaxed text-muted">{t.why}</span>
                </div>
              ))}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <span className="label-caps">References · {c.refs.length} · each verified by Kai</span>
        {c.refs.map((r) => (
          <article key={r.url} className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold">{r.product}</span>
              <a href={r.url} target="_blank" rel="noreferrer" className="truncate text-[12.5px] text-accent hover:underline">
                {r.title} ↗
              </a>
              <span className="ml-auto flex flex-wrap gap-1.5">
                {r.tech.map((t) => (
                  <span key={t} className="rounded-md border border-line px-1.5 py-[2px] text-[11px] text-[#c9d0c8]">
                    {T(t)?.name ?? t}
                  </span>
                ))}
              </span>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {([['Borrow', r.borrow, 'text-accent'], ['Why it fits', r.why, 'text-[#a9c2ea]'], ['Where it could fail', r.fail, 'text-[#f1c45c]']] as const).map(([l, v, cls]) => (
                <div key={l} className="flex flex-col gap-1 rounded-lg bg-canvas p-3">
                  <span className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${cls}`}>{l}</span>
                  <span className="text-[12.5px] leading-relaxed text-[#d3dad2]">{v}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
