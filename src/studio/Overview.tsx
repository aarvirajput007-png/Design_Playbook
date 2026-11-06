/** Project overview: five stage cards, the current handoff, the team rail, the discussion and decision trail. */
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Brain, Copy, MessagesSquare, Trash2 } from 'lucide-react';
import { brainSummary, useBrain } from '../brain/Brain';
import { copyText } from '../lib/copy';
import { useToast } from '../lib/toast';
import { SPECIALISTS, STAGES, STAGE_IDS, type Project, type SpecialistId, type StageId } from './types';
import { activeStage, allConcerns, approvalBlock, approvedCount, engineAsk, fmtTime, ownerNames, requestLabel, stageIndex, stageMeta } from './helpers';
import { Avatar } from './Avatar';
import { SaveBadge, StatusChip } from './ui';
import type { SaveState } from './store';
import { Room } from './Room';

/** a specialist is at work when a stage they own is working, or a discussion round is running */
export const isWorking = (p: Project, id: SpecialistId) => p.discussion.status === 'running' || STAGES.some((st) => st.owners.includes(id) && p.stages[st.id].status === 'working');

export function Overview({ p, save, onOpen, onDelete, onStory, onBrain }: { p: Project; save: SaveState; onOpen: (s: StageId, tab?: string) => void; onDelete: () => void; onStory: () => void; onBrain: () => void }) {
  const active = activeStage(p);
  return (
    <div className="flex flex-col gap-5 px-8 pb-12 pt-6 max-lg:px-6">
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11.5px] text-muted">Brief v{p.contextVersion}</span>
        <SaveBadge state={save} />
        <div className="ml-auto flex items-center gap-2">
          <button className="btn" onClick={onStory}>
            <BookOpen size={15} /> Storyboard
          </button>
          <button className="btn" onClick={onBrain}>
            <Brain size={15} /> Project brain
          </button>
          <button className="btn" onClick={() => onOpen('deliver', 'discussion')}>
            <MessagesSquare size={15} /> Discussion room
          </button>
          <DeleteButton onDelete={onDelete} />
        </div>
      </div>

      {p.requests.length > 0 && <QueueBanner p={p} />}

      <Room p={p} onOpen={onOpen} />

      <ol className="grid grid-cols-5 gap-3 max-xl:grid-cols-3 max-md:grid-cols-2">
        {STAGE_IDS.map((s, i) => {
          const m = stageMeta(s);
          const st = p.stages[s];
          const current = s === active;
          return (
            <li key={s}>
              <button
                onClick={() => onOpen(s)}
                className={`group flex h-full w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-colors ${current ? 'border-accent/55 bg-[#1d2420] shadow-[0_0_0_3px_rgb(197_244_139/0.06)]' : 'border-line bg-surface hover:bg-hover'}`}
                aria-current={current ? 'step' : undefined}
              >
                <span className="flex items-center justify-between font-mono text-[11px] text-muted">
                  0{i + 1}
                  <ArrowUpRight size={14} className="opacity-50 transition-opacity group-hover:opacity-100" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-display text-[18px] font-medium tracking-[-0.01em] text-ink">{m.name}</span>
                  <span className="flex items-center gap-1.5 text-[12px] text-muted">
                    <span className="flex -space-x-1.5">
                      {m.owners.map((o) => (
                        <Avatar key={o} id={o} size={24} ring working={st.status === 'working'} />
                      ))}
                    </span>
                    {ownerNames(s)}
                  </span>
                </span>
                <span className="mt-auto">
                  <StatusChip status={st.status} small />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Handoff p={p} s={active} onOpen={onOpen} />
          <div className="grid gap-5 lg:grid-cols-2">
            <DiscussionCard p={p} onOpen={() => onOpen('deliver', 'discussion')} />
            <DecisionTrail p={p} />
          </div>
          <BrainCard id={p.id} onOpen={onBrain} />
        </div>
        <TeamRail p={p} onOpen={onOpen} />
      </div>
    </div>
  );
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return confirm ? (
    <span className="flex items-center gap-2">
      <span className="text-[12.5px] text-muted">Delete for everyone?</span>
      <button className="btn border-[#6b2b2b] text-[#f28b8b] hover:bg-[#2c1a1a]" onClick={onDelete}>
        Delete
      </button>
      <button className="btn" onClick={() => setConfirm(false)} autoFocus>
        Keep
      </button>
    </span>
  ) : (
    <button className="icon-btn" onClick={() => setConfirm(true)} aria-label="Delete project" title="Delete project">
      <Trash2 size={16} />
    </button>
  );
}

/** Work the owner has asked for that Claude Code hasn't done yet. Honest: nothing runs in the browser. */
export function QueueBanner({ p, compact }: { p: Project; compact?: boolean }) {
  const toast = useToast();
  const ask = engineAsk(p);
  return (
    <div className={`flex items-center gap-4 rounded-xl border border-[#3c4d66] bg-[#1a212b] ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}>
      <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-[#24324a] text-[#a9c2ea]">
        <span className="studio-pulse absolute inset-0 rounded-full border-2 border-[#7fa5f0]" aria-hidden />
        <span className="size-2 rounded-full bg-[#a9c2ea]" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] font-medium text-ink">
          Queued for Claude Code: {p.requests.map(requestLabel).join(' · ')}
        </span>
        <span className="text-[12.5px] text-[#9fb0c8]">
          Ask Claude Code: <span className="font-mono text-[12px] text-ink">“{ask}”</span>. The specialists work there; their drafts appear here when you come back to this window.
        </span>
      </div>
      <button
        className="btn ml-auto shrink-0"
        onClick={async () => {
          await copyText(ask);
          toast('Copied the instruction for Claude Code');
        }}
      >
        <Copy size={14} /> Copy
      </button>
    </div>
  );
}

function handoffStats(p: Project, s: StageId): string[] {
  const open = p.questions.filter((q) => q.status === 'open').length;
  if (s === 'brief') return [`${p.questions.length} questions`, `${open} open`, `${(p.brief.acceptance ?? []).length} acceptance criteria`];
  if (s === 'define') {
    const findings = p.define.findings ?? [];
    const a = findings.filter((f) => f.kind === 'assumption').length;
    return [`${findings.length - a} evidence`, `${a} assumptions`, `${(p.define.screens ?? []).length} screens`];
  }
  if (s === 'explore') {
    const c = allConcerns(p).filter((x) => x.disposition === 'open').length;
    return [`${(p.directions ?? []).length} directions`, p.chosen ? `Direction ${p.chosen} chosen` : 'No direction chosen', `${c} open concerns`];
  }
  if (s === 'design') return [`${(p.design.components ?? []).length} components mapped`, `${Object.values(p.design.checks ?? {}).filter(Boolean).length} / 5 checks reviewed`];
  return [`Discussion: ${(p.discussion.status ?? 'not_started').replace('_', ' ')}`, `${(p.discussion.rounds ?? []).length} / 3 rounds`, `${(p.decisions ?? []).length} decisions`];
}

function Handoff({ p, s, onOpen }: { p: Project; s: StageId; onOpen: (s: StageId) => void }) {
  const m = stageMeta(s);
  const i = stageIndex(s);
  const next = STAGE_IDS[i + 1];
  const block = approvalBlock(p, s);
  const allDone = approvedCount(p) === 5;
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-[linear-gradient(140deg,#1d2421,#191e1e_55%)] p-6">
      <span className="pointer-events-none absolute right-6 top-3 select-none font-display text-[120px] font-medium leading-none tracking-[-0.05em] text-[#c5f48b0d]" aria-hidden>
        0{i + 1}
      </span>
      <span className="label-caps">
        {allDone ? 'Every stage approved' : `Current handoff / ${m.name}${next ? ` → ${stageMeta(next).name}` : ''}`}
      </span>
      <h2 className="mt-3 max-w-[560px] font-display text-[34px] font-medium leading-[1.05] tracking-[-0.035em]">{m.title}</h2>
      <p className="mt-3 max-w-[600px] text-[13.5px] leading-relaxed text-muted">
        {ownerNames(s)} {m.owners.length > 1 ? 'own' : 'owns'} this stage. {p.stages[s].status === 'working' ? 'The work is queued — it arrives as a draft for you to review.' : 'Review the draft, fix what is wrong, then approve the handoff.'}
      </p>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-stretch gap-3 max-md:grid-cols-1">
        <div className="rounded-xl border border-line bg-canvas/70 p-4">
          <span className="label-caps">Receives</span>
          <p className="mt-2 text-[13px] leading-relaxed text-ink">{m.input}</p>
        </div>
        <span className="grid place-items-center text-muted max-md:hidden">
          <ArrowRight size={18} />
        </span>
        <div className="rounded-xl border border-accent/25 bg-canvas/70 p-4">
          <span className="label-caps !text-accent/80">Produces</span>
          <p className="mt-2 text-[13px] leading-relaxed text-ink">{m.output}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button className="btn btn-primary h-10 px-4 text-[13.5px]" onClick={() => onOpen(s)}>
          Open workspace <ArrowUpRight size={15} />
        </button>
        <span className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-muted">
          {handoffStats(p, s).map((t, k) => (
            <span key={k}>
              {k > 0 && <span className="mr-3 text-line">·</span>}
              {t}
            </span>
          ))}
        </span>
        {block && !allDone && <span className="w-full text-[12.5px] text-[#d9c08a]">To approve: {block}</span>}
      </div>
    </section>
  );
}

function TeamRail({ p, onOpen }: { p: Project; onOpen: (s: StageId) => void }) {
  return (
    <aside className="flex flex-col rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <h2 className="font-display text-[18px] font-medium tracking-[-0.01em]">Everyone has a job.</h2>
        <span className="rounded-full border border-line px-2 py-[3px] text-[11px] text-muted">6 specialists</span>
      </div>
      <ul className="flex flex-col">
        {SPECIALISTS.map((s) => (
          <li key={s.id} className="border-b border-line last:border-0">
            <button className="group flex w-full items-start gap-3 px-6 py-3.5 text-left transition-colors hover:bg-hover" onClick={() => onOpen(s.stage)}>
              <Avatar id={s.id} size={40} working={isWorking(p, s.id)} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline gap-2">
                  <span className="text-[13.5px] font-semibold text-ink">{s.name}</span>
                  <span className="text-[12px] text-muted">{s.role}</span>
                </span>
                <span className="text-[12px] leading-snug text-[#a3ad9f]">{s.lens}</span>
              </span>
              <span className="mt-0.5 shrink-0 text-[11px] font-medium text-muted group-hover:text-ink">{stageMeta(s.stage).name}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function DiscussionCard({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const d = p.discussion;
  const text = {
    not_started: 'Not started. When both directions are in, ask the six to argue them out in three rounds.',
    requested: `Round ${d.nextRound ?? 1} is queued for Claude Code.`,
    running: `Round ${d.nextRound ?? d.rounds.length + 1} is running.`,
    awaiting_you: `Round ${d.rounds.length} done — your turn to add facts or overrule before round ${d.rounds.length + 1}.`,
    concluded: d.conclusion ? `Concluded: the team recommends Direction ${d.conclusion.recommendation}.` : 'Concluded.',
  }[d.status];
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="label-caps">Expert discussion</span>
        <span className="font-mono text-[11px] text-muted">{d.rounds.length} / 3 rounds</span>
      </div>
      <div className="flex -space-x-2">
        {SPECIALISTS.map((s) => (
          <Avatar key={s.id} id={s.id} size={32} ring working={d.status === 'running'} />
        ))}
      </div>
      <p className="text-[13px] leading-relaxed text-ink">{text}</p>
      <button className="btn mt-auto self-start" onClick={onOpen}>
        Open discussion room <ArrowRight size={14} />
      </button>
    </section>
  );
}

/** The project brain in one line: what the Board holds and what the team has learned; drift to decide first. */
function BrainCard({ id, onOpen }: { id: string; onOpen: () => void }) {
  const { brain } = useBrain(id);
  const open = brain ? brain.drift.filter((d) => !brain.decisions[d.id]) : [];
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="label-caps">Project brain</span>
        <button className="flex items-center gap-1 text-[12.5px] font-medium text-muted hover:text-ink" onClick={onOpen}>
          Open <ArrowUpRight size={13} />
        </button>
      </div>
      {!brain ? (
        <p className="text-[13px] text-muted">Reading…</p>
      ) : (
        <>
          <p className="text-[13.5px]">{brainSummary(brain)}</p>
          {open.length > 0 ? (
            <ul className="flex flex-col gap-1.5 text-[12.5px] text-muted">
              {open.slice(0, 3).map((d) => (
                <li key={d.id} className="flex items-start gap-2">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-accent" />
                  {d.title}
                </li>
              ))}
              {open.length > 3 && <li className="pl-3.5">and {open.length - 3} more to decide</li>}
            </ul>
          ) : (
            <p className="text-[12.5px] text-muted">{brain.measured ? 'The Board and the brief agree. Every run reads this before the brief.' : 'Fills in once the design lands on the Board; the brief and kit are already here.'}</p>
          )}
        </>
      )}
    </section>
  );
}

function DecisionTrail({ p }: { p: Project }) {
  const list = [...p.decisions].reverse().slice(0, 5);
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="label-caps">Decision trail</span>
        <span className="font-mono text-[11px] text-muted">{p.decisions.length}</span>
      </div>
      {list.length === 0 ? (
        <p className="text-[13px] leading-relaxed text-muted">No decisions yet. Approvals, the chosen direction and your call on the discussion are recorded here.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {list.map((d) => (
            <li key={d.id} className="flex flex-col gap-0.5">
              <span className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="truncate text-ink">
                  {d.question} <span className="text-accent">· {d.choice}</span>
                </span>
                <span className="shrink-0 text-[11px] text-muted">{fmtTime(d.at)}</span>
              </span>
              {d.rationale && <span className="truncate text-[12px] text-muted">{d.rationale}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
