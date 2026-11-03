import { useId } from 'react';
import { FileText, Mic, Plus, X } from 'lucide-react';
import { KITS } from '../../styles/kits';
import type { Project, Question } from '../types';
import { AMBITION, INPUT_KINDS, queue, REQUEST_TYPES, specialist, touchBrief } from '../helpers';
import { Avatar } from '../Avatar';
import { FieldLabel, SectionTitle, TextArea, Waiting } from '../ui';
import type { StageProps } from '../Workspace';

export function BriefStage({ p, update, tab, setTab }: StageProps) {
  /** every brief edit is material: it can invalidate approvals made on the current version */
  const edit = (fn: (d: Project) => void) =>
    update((d) => {
      fn(d);
      touchBrief(d);
    });
  if (tab === 'clarify') return <Clarify p={p} edit={edit} askMore={() => update((d) => queue(d, 'questions'), { now: true })} />;
  if (tab === 'output') return <Output p={p} edit={edit} goClarify={() => setTab('clarify')} />;
  return <Context p={p} edit={edit} />;
}

type Edit = (fn: (d: Project) => void) => void;

function Context({ p, edit }: { p: Project; edit: Edit }) {
  const ids = { brand: useId(), url: useId(), note: useId() };
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12.5px] font-medium">The requirement</span>
          <div className="seg-group h-8" role="radiogroup" aria-label="Where it came from">
            {INPUT_KINDS.map((k) => (
              <button key={k.id} role="radio" aria-checked={p.inputKind === k.id} data-active={p.inputKind === k.id} className="seg !h-[26px]" onClick={() => edit((d) => void (d.inputKind = k.id))}>
                {k.id === 'prd' ? <FileText size={13} /> : <Mic size={13} />}
                {k.label}
              </button>
            ))}
          </div>
        </div>
        <textarea aria-label="The requirement" className="field h-auto min-h-[180px] resize-y py-3 text-[13.5px] leading-relaxed" value={p.request} onChange={(e) => edit((d) => void (d.request = e.target.value))} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[12.5px] font-medium">Request type</legend>
        <div className="grid grid-cols-3 gap-2.5 max-lg:grid-cols-1">
          {REQUEST_TYPES.map((r) => (
            <label key={r.id} className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${p.requestType === r.id ? 'border-accent/60 bg-accent/[0.07]' : 'border-line bg-surface hover:bg-hover'}`}>
              <input type="radio" name="brief-rtype" className="sr-only" checked={p.requestType === r.id} onChange={() => edit((d) => void (d.requestType = r.id))} />
              <span className="text-[13px] font-medium">
                {r.label} {r.tag && <span className="ml-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{r.tag}</span>}
              </span>
              <span className="text-[12px] leading-relaxed text-muted">{r.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 max-lg:grid-cols-1">
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor={ids.brand} hint="Optional">
            Brand kit
          </FieldLabel>
          <select id={ids.brand} className="field" value={p.brand ?? ''} onChange={(e) => edit((d) => void (d.brand = e.target.value || undefined))}>
            <option value="">No brand kit</option>
            {KITS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name} — {k.industry}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor={ids.url} hint={p.requestType === 'addon' ? 'Recommended' : 'Optional'}>
              Existing screen link
            </FieldLabel>
            <input id={ids.url} className="field" inputMode="url" placeholder="https://…" value={p.existingScreen?.url ?? ''} onChange={(e) => edit((d) => void (d.existingScreen = { ...d.existingScreen, url: e.target.value || undefined }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor={ids.note} hint="Optional">
              About that screen
            </FieldLabel>
            <input id={ids.note} className="field" placeholder="Where it lives, who uses it" value={p.existingScreen?.note ?? ''} onChange={(e) => edit((d) => void (d.existingScreen = { ...d.existingScreen, note: e.target.value || undefined }))} />
          </div>
        </div>
      </div>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
        <legend className="sr-only">Ambition</legend>
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[12.5px] font-medium">How far may the team go?</span>
          <span className="font-display text-[15px] font-medium text-accent">{AMBITION[p.ambition - 1]}</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Ambition">
          {AMBITION.map((label, k) => {
            const n = k + 1;
            const on = n <= p.ambition;
            return (
              <button key={n} role="radio" aria-checked={p.ambition === n} aria-label={`${n} — ${label}`} title={label} onClick={() => edit((d) => void (d.ambition = n))} className="group flex flex-col gap-2 rounded-md py-1.5 text-left">
                <span className={`h-2 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-[#2c3334] group-hover:bg-[#3a4243]'}`} />
                <span className={`font-mono text-[11px] ${p.ambition === n ? 'text-ink' : 'text-muted'}`}>{n}</span>
              </button>
            );
          })}
        </div>
        <div className="flex justify-between text-[11.5px] text-muted">
          <span>{AMBITION[0]}</span>
          <span>{AMBITION[4]}</span>
        </div>
      </fieldset>
    </div>
  );
}

function Clarify({ p, edit, askMore }: { p: Project; edit: Edit; askMore: () => void }) {
  const open = p.questions.filter((q) => q.status === 'open').length;
  const queued = p.requests.some((r) => r.kind === 'questions' || r.kind === 'draft_brief');
  const setQ = (id: string, fn: (q: Question) => void) => edit((d) => fn(d.questions.find((q) => q.id === id)!));
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle
        aside={
          <button className="btn" onClick={askMore} disabled={queued} title={queued ? 'Already queued for Claude Code' : undefined}>
            <Plus size={14} /> {queued ? 'Questions queued' : 'Ask Maya for more questions'}
          </button>
        }
      >
        {p.questions.length ? `${p.questions.length} questions · ${open} open` : 'Questions'}
      </SectionTitle>
      {p.questions.length === 0 && (
        <Waiting title="Maya hasn’t asked anything yet.">
          Her questions arrive with the brief draft once Claude Code runs it. Nothing is answered for you: every open question stays visible until you answer it or tell the team to proceed on a stated assumption.
        </Waiting>
      )}
      {p.questions.map((q) => {
        const who = specialist(q.askedBy);
        const isOpen = q.status === 'open';
        return (
          <article key={q.id} className={`flex flex-col gap-3 rounded-xl border p-5 ${isOpen ? 'border-[#5c4a22] bg-[#211e15]' : 'border-line bg-surface'}`}>
            <header className="flex items-center gap-2.5">
              <Avatar id={q.askedBy} size={32} />
              <span className="text-[13px] font-semibold">{who.name}</span>
              <span className="text-[12px] text-muted">{who.role}</span>
              <span className={`ml-auto rounded-full px-2 py-[3px] text-[11px] font-medium ${isOpen ? 'bg-[#3a3017] text-[#f1c45c]' : q.status === 'assumed' ? 'bg-[#24324a] text-[#a9c2ea]' : 'bg-quiet/60 text-quiet-text'}`}>
                {isOpen ? 'Open' : q.status === 'assumed' ? 'Proceeding on assumption' : 'Answered'}
              </span>
            </header>
            <p className="text-[14.5px] leading-relaxed text-ink">{q.text}</p>
            {q.why && <p className="text-[12.5px] leading-relaxed text-muted">Why it matters: {q.why}</p>}
            <textarea
              aria-label={`Answer to: ${q.text}`}
              className="field h-auto resize-y py-2 leading-relaxed"
              rows={2}
              placeholder={q.status === 'assumed' ? 'State the assumption the team should proceed on' : 'Your answer'}
              value={q.answer ?? ''}
              onChange={(e) =>
                setQ(q.id, (x) => {
                  x.answer = e.target.value;
                  if (x.status === 'open' && e.target.value.trim()) x.status = 'answered';
                  if (x.status === 'answered' && !e.target.value.trim()) x.status = 'open';
                })
              }
            />
            <div className="flex items-center gap-2">
              <div className="seg-group h-8" role="radiogroup" aria-label="Question status">
                {(['open', 'answered', 'assumed'] as const).map((s) => (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={q.status === s}
                    data-active={q.status === s}
                    className="seg !h-[26px] disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={s !== 'open' && !q.answer?.trim()}
                    title={s !== 'open' && !q.answer?.trim() ? 'Write the answer or assumption first' : undefined}
                    onClick={() => setQ(q.id, (x) => void (x.status = s))}
                  >
                    {s === 'open' ? 'Open' : s === 'answered' ? 'Answered' : 'Proceed on assumption'}
                  </button>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Output({ p, edit, goClarify }: { p: Project; edit: Edit; goClarify: () => void }) {
  const b = p.brief;
  const set = (k: keyof Omit<typeof b, 'acceptance'>) => (v: string) => edit((d) => void (d.brief[k] = v));
  const open = p.questions.filter((q) => q.status === 'open').length;
  const empty = !b.problem && !b.audience && !b.scope && !b.acceptance.length;
  return (
    <div className="flex flex-col gap-6">
      {p.intents && p.intents.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="label-caps">What the experience must do · Maya’s design intents</span>
          <div className="grid gap-2 md:grid-cols-2">
            {p.intents.map((x) => (
              <div key={x.op + x.text} className="rounded-xl border border-line bg-surface p-3.5 text-[12.5px] leading-relaxed">
                <span className="mr-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">{x.op}</span>
                {x.text}
              </div>
            ))}
          </div>
        </div>
      )}
      {empty && (
        <Waiting title="No brief draft yet.">
          Maya writes the first draft from your requirement when Claude Code runs the queued request. You can also write it yourself — it is yours to edit either way.
        </Waiting>
      )}
      {open > 0 && (
        <button onClick={goClarify} className="flex items-center gap-2 self-start rounded-lg border border-[#5c4a22] bg-[#211e15] px-3 py-2 text-[12.5px] text-[#f1c45c] hover:bg-[#2a2416]">
          {open} open question{open > 1 ? 's' : ''} could change this brief — answer them in Clarify
        </button>
      )}
      <div className="grid grid-cols-2 gap-5 max-lg:grid-cols-1">
        <TextArea label="Problem" required value={b.problem} onChange={set('problem')} rows={4} placeholder="What is broken or missing, for whom, and how we know" />
        <TextArea label="Audience" required value={b.audience} onChange={set('audience')} rows={4} placeholder="Who uses this, and what they are trying to get done" />
        <TextArea label="Scope" required value={b.scope} onChange={set('scope')} rows={4} placeholder="What this project changes" />
        <TextArea label="Exclusions" value={b.exclusions} onChange={set('exclusions')} rows={4} placeholder="What it deliberately does not touch" />
      </div>
      <TextArea label="Success" value={b.success} onChange={set('success')} rows={2} placeholder="How we will know it worked" />
      <div className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[12.5px] font-medium">Acceptance criteria</span>
          <span className="text-[11.5px] text-muted">{b.acceptance.some((a) => a.trim()) ? `${b.acceptance.filter((a) => a.trim()).length} criteria` : 'At least one required'}</span>
        </div>
        <ol className="flex flex-col gap-2">
          {b.acceptance.map((a, k) => (
            <li key={k} className="flex items-center gap-2">
              <span className="w-6 shrink-0 text-right font-mono text-[11px] text-muted">{k + 1}.</span>
              <input aria-label={`Acceptance criterion ${k + 1}`} className="field" value={a} placeholder="Given … when … then …" onChange={(e) => edit((d) => void (d.brief.acceptance[k] = e.target.value))} />
              <button className="icon-btn shrink-0" aria-label={`Remove criterion ${k + 1}`} onClick={() => edit((d) => void d.brief.acceptance.splice(k, 1))}>
                <X size={15} />
              </button>
            </li>
          ))}
        </ol>
        <button className="btn self-start" onClick={() => edit((d) => void d.brief.acceptance.push(''))}>
          <Plus size={14} /> Add criterion
        </button>
      </div>
    </div>
  );
}
