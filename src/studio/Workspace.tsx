/**
 * The stage workspace: a large, maximizable dialog. Stage navigation on the left, the stage's
 * tabs in the middle, the handoff contract on the right, and a footer whose approval action is
 * named for the handoff and stays disabled with a visible reason until the gate is met.
 */
import { useId, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Lock, Maximize2, Minimize2, RefreshCw, X } from 'lucide-react';
import { SPECIALISTS, STAGE_IDS, type Project, type StageId } from './types';
import { approvalBlock, approve, fmtDate, ownerNames, rerun, STAGE_REQUEST, stageIndex, stageMeta, specialist } from './helpers';
import type { ProjectStore } from './store';
import { kitName } from './ProjectList';
import { Avatar } from './Avatar';
import { QueueBanner, isWorking } from './Overview';
import { Modal, SaveBadge, StatusChip, StatusDot, Tabs } from './ui';
import { brainSummary, useBrain } from '../brain/Brain';
import { BriefStage } from './stages/Brief';
import { DefineStage } from './stages/Define';
import { ExploreStage } from './stages/Explore';
import { DesignStage } from './stages/Design';
import { DeliverStage } from './stages/Deliver';

export const STAGE_TABS: Record<StageId, readonly { id: string; label: string }[]> = {
  brief: [
    { id: 'context', label: 'Context' },
    { id: 'clarify', label: 'Clarify' },
    { id: 'output', label: 'Brief output' },
  ],
  define: [
    { id: 'constellation', label: 'Constellation' },
    { id: 'evidence', label: 'Evidence & assumptions' },
    { id: 'journey', label: 'User journey' },
    { id: 'screens', label: 'Screen inventory' },
  ],
  explore: [
    { id: 'directions', label: 'Directions' },
    { id: 'flow', label: 'Wireframe flow' },
    { id: 'review', label: 'Review & decision' },
  ],
  design: [
    { id: 'final', label: 'Final design' },
    { id: 'map', label: 'Component map' },
    { id: 'checks', label: 'Quality checklist' },
    { id: 'notes', label: 'Notes' },
  ],
  deliver: [
    { id: 'discussion', label: 'Expert discussion' },
    { id: 'package', label: 'Delivery package' },
  ],
};

const INTRO: Record<StageId, string> = {
  brief: 'Maya turns your requirement into a brief and asks about whatever is missing. Answer her questions, correct the draft, then approve it.',
  define: 'Kai checks what is actually proven. Evidence carries a source; anything unproven is labelled as an assumption until someone verifies it.',
  explore: 'Arjun maps the screens; Elena challenges behaviour and recovery. Compare both directions, inspect the flow, then make an explicit decision.',
  design: 'Jules builds with what already exists. Every component gets a verdict — reuse, adapt or new — with the reason.',
  deliver: 'Arthur runs a three-round discussion with the whole team. Their conclusion is advice; the decision, and the handover, are yours.',
};

export function approveLabel(s: StageId) {
  const next = STAGE_IDS[stageIndex(s) + 1];
  const what = { brief: 'brief', define: 'definition', explore: 'direction', design: 'design', deliver: 'delivery' }[s];
  return next ? `Approve ${what} & hand off to ${ownerNames(next)}` : `Approve ${what}`;
}

export interface StageProps {
  p: Project;
  update: ProjectStore['update'];
  tab: string;
  setTab: (t: string) => void;
}

export function Workspace({ store, stage, tab, onNavigate, onClose }: { store: ProjectStore; stage: StageId; tab?: string; onNavigate: (s: StageId, tab?: string) => void; onClose: () => void }) {
  const p = store.project!;
  const head = useId();
  const [max, setMax] = useState(false);
  const tabs = STAGE_TABS[stage];
  const current = tabs.find((t) => t.id === tab)?.id ?? tabs[0].id;
  const m = stageMeta(stage);
  const st = p.stages[stage];
  const block = approvalBlock(p, stage);
  const i = stageIndex(stage);
  const openQ = p.questions.filter((q) => q.status === 'open').length;
  const props: StageProps = { p, update: store.update, tab: current, setTab: (t) => onNavigate(stage, t) };
  // the discussion room shows its own queue state
  const stageQueued = p.requests.some((r) => (r.kind === 'questions' ? stage === 'brief' : r.kind !== 'discussion_round' && STAGE_REQUEST[stage] === r.kind));

  const close = async () => {
    await store.flush();
    onClose();
  };

  return (
    <Modal labelledBy={head} onClose={close} overlayClass={max ? 'p-0' : 'p-6 max-md:p-0'} className={max ? 'h-full w-full' : 'h-full max-h-[920px] w-full max-w-[1400px] rounded-[20px] max-md:rounded-none'}>
      <header className="flex shrink-0 items-center gap-4 border-b border-line px-7 py-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="label-caps truncate">
            Stage 0{i + 1} / {p.title}
          </span>
          <h2 id={head} className="truncate font-display text-[24px] font-medium leading-tight tracking-[-0.025em]">
            {m.name} <span className="text-muted">·</span> {m.title}
          </h2>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <SaveBadge state={store.save} />
          <StatusChip status={st.status} />
          <span className="mx-1 h-5 w-px bg-line" />
          <button className="icon-btn" onClick={() => setMax(!max)} aria-label={max ? 'Restore size' : 'Maximize'} title={max ? 'Restore size' : 'Maximize'} aria-pressed={max}>
            {max ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button className="icon-btn" onClick={close} aria-label="Close workspace" title="Close (Esc)">
            <X size={18} />
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[200px_minmax(0,1fr)_300px] max-xl:grid-cols-[180px_minmax(0,1fr)] max-md:grid-cols-1">
        <nav aria-label="Stages" className="flex flex-col gap-1 overflow-y-auto border-r border-line bg-panel p-3 max-md:flex-row max-md:overflow-x-auto max-md:border-b max-md:border-r-0">
          {STAGE_IDS.map((s, k) => {
            const ss = p.stages[s].status;
            return (
              <button key={s} className="nav-item !h-auto !py-2.5" data-active={s === stage} aria-current={s === stage ? 'step' : undefined} onClick={() => onNavigate(s)}>
                <span className={`grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[10.5px] ${ss === 'approved' ? 'border-accent/60 bg-accent/15 text-accent' : s === stage ? 'border-[#5e7356] text-[#d8eac7]' : 'border-line text-muted'}`}>
                  {ss === 'approved' ? <Check size={12} strokeWidth={2.6} /> : `0${k + 1}`}
                </span>
                <span className="flex min-w-0 flex-col items-start gap-0.5">
                  <span>{stageMeta(s).name}</span>
                  <span className="flex items-center gap-1.5 text-[11px] font-normal text-muted">
                    <StatusDot status={ss} />
                    {ss === 'needs_input' ? 'Needs input' : ss === 'needs_review' ? 'Needs review' : ss.charAt(0).toUpperCase() + ss.slice(1)}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <main className="flex min-h-0 min-w-0 flex-col overflow-y-auto" aria-label={`${m.name} workspace`}>
          <div className="flex flex-col gap-5 px-7 pb-10 pt-6">
            <p className="max-w-[820px] text-[13.5px] leading-relaxed text-muted">{INTRO[stage]}</p>
            {st.status === 'stale' && (
              <div className="flex items-center gap-3 rounded-xl border border-[#6a4620] bg-[#2b2016] px-4 py-3 text-[13px] text-[#f5c08a]">
                <RefreshCw size={15} className="shrink-0" />
                <span>
                  <strong className="font-semibold">Stale.</strong> The brief changed (now v{p.contextVersion}) after this was approved on v{st.approvedVersion ?? '?'}. Re-run it with the new brief, or re-approve it if it still holds.
                </span>
              </div>
            )}
            {st.status === 'failed' && (
              <div className="rounded-xl border border-[#6b2b2b] bg-[#2c1a1a] px-4 py-3 text-[13px] text-[#f2b3b3]">
                <strong className="font-semibold">The last run failed.</strong> {st.note ?? 'Re-run it from the footer.'}
              </div>
            )}
            {stageQueued && <QueueBanner p={p} compact />}
            <Tabs tabs={tabs} value={current} onChange={(t) => onNavigate(stage, t)} label={`${m.name} sections`} count={stage === 'brief' ? { clarify: openQ } : undefined} />
            <div role="tabpanel" aria-label={tabs.find((t) => t.id === current)?.label} className="fade-in" key={`${stage}-${current}`}>
              {stage === 'brief' && <BriefStage {...props} />}
              {stage === 'define' && <DefineStage {...props} />}
              {stage === 'explore' && <ExploreStage {...props} />}
              {stage === 'design' && <DesignStage {...props} />}
              {stage === 'deliver' && <DeliverStage {...props} />}
            </div>
          </div>
        </main>

        <ContextRail p={p} stage={stage} onNavigate={onNavigate} />
      </div>

      <footer className="flex shrink-0 items-center gap-3 border-t border-line bg-panel px-7 py-4">
        <span className={`flex min-w-0 items-center gap-2 text-[12.5px] ${block && st.status !== 'approved' ? 'text-[#d9c08a]' : 'text-muted'}`} id={`${head}-why`}>
          {st.status === 'approved' ? (
            <>
              <Check size={14} className="text-accent" /> Approved {fmtDate(st.approvedAt)} on brief v{st.approvedVersion}.
            </>
          ) : block ? (
            <>
              <Lock size={13} className="shrink-0" /> <span className="truncate">{block}</span>
            </>
          ) : (
            <span className="truncate">Ready. Approving records a decision{STAGE_IDS[i + 1] ? ` and hands off to ${ownerNames(STAGE_IDS[i + 1])}` : ''}.</span>
          )}
        </span>
        <div className="ml-auto flex shrink-0 items-center gap-2.5">
          {(st.status === 'stale' || st.status === 'failed') && STAGE_REQUEST[stage] && (
            <button className="btn h-10" onClick={() => store.update((d) => rerun(d, stage), { now: true })}>
              <RefreshCw size={14} /> Re-run with {ownerNames(stage)}
            </button>
          )}
          <button className="btn h-10 px-4" onClick={close}>
            Save & close
          </button>
          {st.status !== 'approved' && (
            <button className="btn btn-primary h-10 px-4 disabled:cursor-not-allowed disabled:border-line disabled:bg-[#2a3129] disabled:text-[#7d8a78]" disabled={!!block} aria-describedby={`${head}-why`} onClick={() => store.update((d) => approve(d, stage), { now: true })}>
              {st.status === 'stale' ? `Re-approve ${m.name.toLowerCase()}` : approveLabel(stage)}
              {!block && <Check size={15} />}
            </button>
          )}
        </div>
      </footer>
    </Modal>
  );
}

function RailBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5 border-b border-line px-5 py-5 last:border-0">
      <h3 className="label-caps">{title}</h3>
      {children}
    </section>
  );
}

function ContextRail({ p, stage, onNavigate }: { p: Project; stage: StageId; onNavigate: (s: StageId, tab?: string) => void }) {
  const m = stageMeta(stage);
  const { brain } = useBrain(p.id);
  const reads: { title: string; meta: string; href?: string; go?: () => void }[] = [{ title: 'Project brain', meta: brain ? brainSummary(brain) : 'told · measured · learned', href: `#/studio/${p.id}/brain` }];
  if (stage !== 'brief') reads.push({ title: 'The brief', meta: `Brief output · v${p.contextVersion}`, go: () => onNavigate('brief', 'output') });
  else reads.push({ title: 'Your requirement', meta: p.inputKind === 'prd' ? 'PRD · as pasted' : 'Verbal brief · as written down', go: () => onNavigate('brief', 'context') });
  if (p.existingScreen?.url) reads.push({ title: 'Existing screen', meta: p.existingScreen.note || p.existingScreen.url, href: p.existingScreen.url });
  if (p.brand) reads.push({ title: `${kitName(p.brand) ?? p.brand} kit`, meta: 'Styles · tokens and screens', href: `#/styles/${p.brand}` });
  if (stage === 'explore' || stage === 'design') reads.push({ title: 'Form component library', meta: 'Library · reuse before you invent', href: '#/library' });
  if (stage === 'explore' || stage === 'design') reads.push({ title: 'Logo set', meta: 'Icons · real brand marks, never typeset a brand', href: '#/icons/logos' });
  if (stage === 'explore' || stage === 'design' || stage === 'deliver') if (p.define.journey.length) reads.push({ title: 'User journey', meta: `Define · ${p.define.journey.length} steps`, go: () => onNavigate('define', 'journey') });
  if (stage === 'deliver') reads.push({ title: 'Decision trail', meta: `${p.decisions.length} decisions`, go: () => onNavigate('deliver', 'package') });

  return (
    <aside className="flex min-h-0 flex-col overflow-y-auto border-l border-line bg-panel max-xl:hidden" aria-label="Handoff context">
      <RailBlock title={m.owners.length > 1 ? 'Accountable owners' : 'Accountable owner'}>
        <ul className="flex flex-col gap-3">
          {m.owners.map((o) => {
            const s = specialist(o);
            return (
              <li key={o} className="flex items-center gap-3">
                <Avatar id={o} size={40} working={isWorking(p, o)} />
                <span className="flex flex-col">
                  <span className="text-[13.5px] font-semibold">{s.name}</span>
                  <span className="text-[12px] text-muted">{s.role}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="text-[12.5px] leading-relaxed text-muted">The owner prepares the output. You approve the handoff.</p>
      </RailBlock>
      <RailBlock title="Receives">
        <p className="text-[12.5px] leading-relaxed text-ink">{m.input}</p>
      </RailBlock>
      <RailBlock title="Produces">
        <p className="text-[12.5px] leading-relaxed text-ink">{m.output}</p>
      </RailBlock>
      <RailBlock title="Read before starting">
        <ul className="flex flex-col gap-2">
          {reads.map((r) => {
            const inner = (
              <>
                <span className="flex items-center gap-1 text-[12.5px] font-medium text-ink">
                  {r.title} <ArrowUpRight size={12} className="text-muted" />
                </span>
                <span className="truncate text-[11.5px] text-muted">{r.meta}</span>
              </>
            );
            const cls = 'flex w-full min-w-0 flex-col gap-0.5 rounded-lg border border-line bg-surface px-3 py-2.5 text-left transition-colors hover:bg-hover';
            return (
              <li key={r.title}>
                {r.href ? (
                  <a className={cls} href={r.href} target="_blank" rel="noreferrer">
                    {inner}
                  </a>
                ) : (
                  <button className={cls} onClick={r.go}>
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </RailBlock>
      <RailBlock title={`What ${m.owners.map((o) => specialist(o).name).join(' and ')} always ${m.owners.length > 1 ? 'check' : 'checks'}`}>
        <ul className="flex flex-col gap-2">
          {SPECIALISTS.filter((s) => m.owners.includes(s.id))
            .flatMap((s) => s.checks)
            .map((c) => (
              <li key={c} className="flex gap-2 text-[12.5px] leading-relaxed text-[#b9c2b6]">
                <span className="mt-[7px] size-1 shrink-0 rounded-full bg-muted" />
                {c}
              </li>
            ))}
        </ul>
      </RailBlock>
    </aside>
  );
}
