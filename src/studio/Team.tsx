/**
 * Meet the team: each specialist's speciality, what they always check, what they argue for in the
 * discussion, the stage they own and the laws they lean on (linked into Form's Guidelines).
 */
import { useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { SPECIALISTS, STAGES, type SpecialistId } from './types';
import { Avatar } from './Avatar';
import { Modal } from './ui';

export function TeamDialog({ onClose, start }: { onClose: () => void; start?: SpecialistId }) {
  const head = useId();
  const [on, setOn] = useState<SpecialistId>(start ?? 'maya');
  const s = SPECIALISTS.find((x) => x.id === on)!;
  const stage = STAGES.find((x) => x.id === s.stage)!;
  const n = STAGES.indexOf(stage) + 1;
  return createPortal(
    <Modal labelledBy={head} onClose={onClose} className="max-h-full w-full max-w-[920px] rounded-[20px]">
      <header className="flex shrink-0 items-start gap-4 border-b border-line px-7 py-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps">Meet the team</span>
          <h2 id={head} className="font-display text-[22px] font-medium tracking-[-0.02em]">
            Six specialists, one shared context.
          </h2>
        </div>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-[220px_minmax(0,1fr)] max-md:grid-cols-1">
        <nav aria-label="Specialists" className="flex flex-col gap-1 border-r border-line p-3 max-md:flex-row max-md:overflow-x-auto max-md:border-b max-md:border-r-0">
          {SPECIALISTS.map((x) => (
            <button key={x.id} onClick={() => setOn(x.id)} aria-current={on === x.id} className={`flex shrink-0 items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${on === x.id ? 'bg-tab-active text-tab-active-text' : 'hover:bg-hover'}`}>
              <Avatar id={x.id} size={32} />
              <span className="flex flex-col leading-tight">
                <span className="text-[13px] font-medium">{x.name}</span>
                <span className="text-[11.5px] text-muted">{x.role}</span>
              </span>
            </button>
          ))}
        </nav>
        <article className="flex min-h-0 flex-col gap-6 overflow-y-auto p-7">
          <div className="flex items-center gap-5">
            <Avatar id={s.id} size={96} />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h3 className="font-display text-[24px] font-medium tracking-[-0.02em]">{s.name}</h3>
              <span className="text-[13px] text-muted">
                {s.role} · owns <span className="text-ink">0{n} {stage.name}</span>
              </span>
              <p className="max-w-[560px] text-[13.5px] leading-relaxed text-[#d3dad2]">{s.bio}</p>
            </div>
          </div>
          <section className="flex flex-col gap-2.5">
            <span className="label-caps">Specialities</span>
            <ul className="flex flex-wrap gap-1.5">
              {s.skills.map((k) => (
                <li key={k} className="rounded-md border border-line bg-surface px-2.5 py-1 text-[12.5px]">
                  {k}
                </li>
              ))}
            </ul>
          </section>
          <div className="grid gap-4 md:grid-cols-2">
            <section className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
              <span className="label-caps">Always checks</span>
              <ul className="flex flex-col gap-1.5">
                {s.checks.map((c) => (
                  <li key={c} className="flex gap-2 text-[13px] leading-relaxed">
                    <span className="mt-[9px] size-1 shrink-0 rounded-full bg-accent" />
                    {c}
                  </li>
                ))}
              </ul>
            </section>
            <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-col gap-1">
                <span className="label-caps">In the discussion, argues for</span>
                <span className="text-[13.5px]">{s.lens}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="label-caps">Receives</span>
                <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{stage.input}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="label-caps">Produces</span>
                <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{stage.output}</span>
              </div>
            </section>
          </div>
          <section className="flex flex-col gap-2.5">
            <span className="label-caps">Leans on</span>
            <ul className="flex flex-wrap gap-2">
              {s.drawsOn.map((d) => (
                <li key={d.ref}>
                  <a href={`#/guidelines/${d.ref}`} className="inline-flex items-center gap-1.5 rounded-md border border-[#4b4070] bg-[#221e33] px-2.5 py-1 text-[12.5px] text-[#cfc3f7] transition-colors hover:border-[#6d5ea3]">
                    {d.label} <ArrowUpRight size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </Modal>,
    document.body,
  );
}
