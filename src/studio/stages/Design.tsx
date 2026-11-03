import { useState } from 'react';
import { exportToBoard } from '../toBoard';
import { Info, Plus, X } from 'lucide-react';
import type { ComponentUse } from '../types';
import { CHECKS, queue } from '../helpers';
import { ComponentChip } from './Explore';
import { Waiting } from '../ui';
import { DESIGNS, DESIGN_VERSIONS } from '../designs';
import { DesignViewer } from '../designs/Viewer';
import type { StageProps } from '../Workspace';

const VERDICT: Record<ComponentUse['verdict'], { label: string; cls: string }> = {
  reuse: { label: 'Reuse', cls: 'border-quiet-border/60 bg-quiet/50 text-quiet-text' },
  adapt: { label: 'Adapt', cls: 'border-[#6a4f1f] bg-[#2a2216] text-[#f4c165]' },
  new: { label: 'New', cls: 'border-[#3c4d66] bg-[#1d2633] text-[#a9c2ea]' },
};

export function DesignStage({ p, update, tab }: StageProps) {
  if (tab === 'final' || !tab) {
    const d = DESIGNS[p.id];
    return d ? (
      <DesignViewer d={d} versions={DESIGN_VERSIONS[p.id]} onBoard={async () => {
            const id = await exportToBoard(p, DESIGN_VERSIONS[p.id] ?? [{ label: 'Final', d: DESIGNS[p.id] }]);
            window.location.hash = `/board/${id}`;
          }} />
    ) : (
      <Waiting title={p.chosen ? 'Jules hasn’t built the final screens yet.' : 'Choose a direction first.'}>
        {p.chosen ? `Ask Claude Code to build the final design for ${p.title}. Screens are composed from the brief’s intents first, then the brand kit, with every region pinned to its technique.` : 'The final screens are built from the direction you choose in Explore.'}
      </Waiting>
    );
  }
  if (tab === 'checks')
    return (
      <div className="flex flex-col gap-4">
        <p className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-[12.5px] leading-relaxed text-muted">
          <Info size={15} className="mt-px shrink-0 text-[#a9c2ea]" />A tick records that a person reviewed this. It is not proof that automated accessibility testing passed.
        </p>
        <ul className="flex flex-col overflow-hidden rounded-xl border border-line">
          {CHECKS.map((c) => {
            const on = !!p.design.checks[c.id];
            return (
              <li key={c.id} className="border-b border-line last:border-0">
                <label className="flex cursor-pointer items-start gap-3.5 px-4 py-3.5 hover:bg-hover has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent">
                  <input type="checkbox" className="peer sr-only" checked={on} onChange={(e) => update((d) => void (d.design.checks[c.id] = e.target.checked))} />
                  <span className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border ${on ? 'border-accent bg-accent text-on-accent' : 'border-[#4a5352]'}`} aria-hidden>
                    {on && (
                      <svg viewBox="0 0 12 12" width="11" height="11">
                        <path d="M2.5 6.2 5 8.6 9.5 3.6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13.5px] font-medium">{c.label}</span>
                    <span className="text-[12px] text-muted">{c.hint}</span>
                  </span>
                  <span className="ml-auto shrink-0 text-[11.5px] text-muted">{on ? 'Reviewed' : 'Not reviewed'}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    );
  if (tab === 'notes')
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor="design-notes" className="text-[12.5px] font-medium">
          Design notes <span className="font-normal text-muted">— revision notes, open visual questions, links to Figma</span>
        </label>
        <textarea id="design-notes" className="field h-auto min-h-[280px] resize-y py-3 leading-relaxed" value={p.design.notes} onChange={(e) => update((d) => void (d.design.notes = e.target.value))} />
      </div>
    );
  return <ComponentMap p={p} update={update} />;
}

function ComponentMap({ p, update }: Pick<StageProps, 'p' | 'update'>) {
  const [comp, setComp] = useState('');
  const [reason, setReason] = useState('');
  const ready = p.stages.explore.status === 'approved';
  const queued = p.requests.some((r) => r.kind === 'design_map');
  const rows = p.design.components;
  const count = (v: ComponentUse['verdict']) => rows.filter((r) => r.verdict === v).length;
  const add = () => {
    if (!comp.trim()) return;
    update((d) => void d.design.components.push({ component: comp.trim(), verdict: 'reuse', reason: reason.trim() }));
    setComp('');
    setReason('');
  };
  return (
    <div className="flex flex-col gap-5">
      {rows.length === 0 ? (
        <Waiting
          title="No component map yet."
          action={
            ready && !queued ? (
              <button
                className="btn"
                onClick={() =>
                  update(
                    (d) => {
                      queue(d, 'design_map');
                      d.stages.design = { status: 'working' };
                    },
                    { now: true },
                  )
                }
              >
                Ask Jules to map the components
              </button>
            ) : null
          }
        >
          {!ready ? 'Jules starts once you approve the chosen direction.' : queued ? 'Queued — Jules’ map arrives when Claude Code runs it.' : ''} Every component gets a verdict — reuse, adapt or new — and the reason.
        </Waiting>
      ) : (
        <>
          <div className="flex gap-2 text-[12px] text-muted">
            {(['reuse', 'adapt', 'new'] as const).map((v) => (
              <span key={v} className={`rounded-full border px-2.5 py-[3px] ${VERDICT[v].cls}`}>
                {count(v)} {VERDICT[v].label.toLowerCase()}
              </span>
            ))}
          </div>
          <table className="w-full overflow-hidden rounded-xl border border-line text-left text-[13px]">
            <thead className="bg-surface text-[11.5px] text-muted">
              <tr>
                <th className="w-[26%] px-4 py-2.5 font-medium">Component</th>
                <th className="w-[200px] px-4 py-2.5 font-medium">Verdict</th>
                <th className="px-4 py-2.5 font-medium">Reason</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k} className="group border-t border-line align-top">
                  <td className="px-4 py-3">
                    <ComponentChip id={r.component} />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1" role="radiogroup" aria-label={`Verdict for ${r.component}`}>
                      {(['reuse', 'adapt', 'new'] as const).map((v) => (
                        <button key={v} role="radio" aria-checked={r.verdict === v} onClick={() => update((d) => void (d.design.components[k].verdict = v))} className={`h-6 rounded-full border px-2 text-[11px] font-medium transition-colors ${r.verdict === v ? VERDICT[v].cls : 'border-transparent text-muted hover:text-ink'}`}>
                          {VERDICT[v].label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 leading-relaxed text-[#c6cec3]">{r.reason || <span className="italic text-[#f5a656]">No reason given</span>}</td>
                  <td className="pr-2 pt-2">
                    <button className="icon-btn !size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label={`Remove ${r.component}`} onClick={() => update((d) => void d.design.components.splice(k, 1))}>
                      <X size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-2">
        <input aria-label="Component id" className="field font-mono text-[12px]" value={comp} onChange={(e) => setComp(e.target.value)} placeholder="Library component id, e.g. bottom-sheet" />
        <input aria-label="Reason" className="field" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why reuse, adapt or build new" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn h-9" onClick={add} disabled={!comp.trim()}>
          <Plus size={14} /> Add
        </button>
      </div>
    </div>
  );
}
