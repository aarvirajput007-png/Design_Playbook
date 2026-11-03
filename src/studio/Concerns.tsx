/** Concerns raised in the discussion: severity chips and the owner's disposition actions. */
import { useId, useState } from 'react';
import type { Concern, Project } from './types';
import { specialist } from './helpers';
import { Avatar } from './Avatar';

export const SEVERITY_CLS: Record<Concern['severity'], string> = {
  blocker: 'border-[#7a3030] bg-[#2f1919] text-[#ff9c9c]',
  major: 'border-[#6a4f1f] bg-[#2a2216] text-[#f4c165]',
  minor: 'border-line bg-surface text-muted',
};
const DISPOSITION: Record<Concern['disposition'], string> = {
  open: 'Open',
  accepted: 'Accepted & included',
  change_requested: 'Change requested',
  deferred: 'Deferred',
  resolved: 'Resolved',
};

export function ConcernChip({ c }: { c: Concern }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 text-[11.5px]">
      <span className={`inline-flex h-[20px] shrink-0 items-center rounded border px-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] ${SEVERITY_CLS[c.severity]}`}>{c.severity}</span>
      <span className="truncate text-[#c6cec3]">{c.statement}</span>
      <span className={`shrink-0 ${c.disposition === 'open' ? 'text-[#f1c45c]' : 'text-muted'}`}>· {DISPOSITION[c.disposition]}</span>
    </span>
  );
}

export function setConcern(d: Project, id: string, fn: (c: Concern) => void) {
  for (const r of d.discussion.rounds) for (const m of r.messages) for (const c of m.concerns ?? []) if (c.id === id) fn(c);
}

export function ConcernCard({ c, onChange }: { c: Concern; onChange: (fn: (c: Concern) => void) => void }) {
  const [deferring, setDeferring] = useState(false);
  const [reason, setReason] = useState(c.reason ?? '');
  const rid = useId();
  const who = specialist(c.by);
  const act = (disposition: Concern['disposition'], r?: string) =>
    onChange((x) => {
      x.disposition = disposition;
      if (r !== undefined) x.reason = r;
    });
  return (
    <article className={`flex flex-col gap-3 rounded-xl border p-4 ${c.severity === 'blocker' && (c.disposition === 'open' || c.disposition === 'change_requested') ? 'border-[#7a3030] bg-[#1f1717]' : 'border-line bg-surface'}`}>
      <header className="flex items-center gap-2.5">
        <Avatar id={c.by} size={24} />
        <span className="text-[12.5px] font-semibold">{who.name}</span>
        <span className={`inline-flex h-[20px] items-center rounded border px-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] ${SEVERITY_CLS[c.severity]}`}>{c.severity}</span>
        <span className={`ml-auto text-[11.5px] ${c.disposition === 'open' ? 'text-[#f1c45c]' : 'text-muted'}`}>{DISPOSITION[c.disposition]}</span>
      </header>
      <p className="text-[13.5px] leading-relaxed text-ink">{c.statement}</p>
      {c.evidence && <p className="text-[12px] leading-relaxed text-muted">Evidence: {c.evidence}</p>}
      {c.disposition === 'deferred' && c.reason && <p className="text-[12px] leading-relaxed text-[#a9c2ea]">Deferred because: {c.reason}</p>}
      {deferring ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={rid} className="text-[12px] font-medium">
            Why can it wait, and who owns it?
          </label>
          <div className="flex gap-2">
            <input id={rid} className="field" autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Kai validates with support data after launch — low impact on v1" />
            <button
              className="btn btn-primary h-9 shrink-0"
              disabled={!reason.trim()}
              onClick={() => {
                act('deferred', reason.trim());
                setDeferring(false);
              }}
            >
              Defer
            </button>
            <button className="btn h-9 shrink-0" onClick={() => setDeferring(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button className="btn h-8 text-[12.5px]" data-active={c.disposition === 'accepted'} aria-pressed={c.disposition === 'accepted'} onClick={() => act('accepted')}>
            Accept & include
          </button>
          <button className="btn h-8 text-[12.5px]" data-active={c.disposition === 'change_requested'} aria-pressed={c.disposition === 'change_requested'} onClick={() => act('change_requested')}>
            Request change
          </button>
          <button className="btn h-8 text-[12.5px]" data-active={c.disposition === 'deferred'} aria-pressed={c.disposition === 'deferred'} onClick={() => setDeferring(true)}>
            Defer with reason
          </button>
          {c.disposition !== 'open' && (
            <button className="btn h-8 border-transparent bg-transparent text-[12.5px] text-muted" onClick={() => act('open')}>
              Reopen
            </button>
          )}
        </div>
      )}
    </article>
  );
}
