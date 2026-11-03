/**
 * The discussion room. Every message here was written by the engine (or by you): the app only
 * queues rounds and shows status honestly. It never writes a specialist's words.
 */
import { useEffect, useId, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Copy, CornerDownRight, MessagesSquare, Users } from 'lucide-react';
import { copyText } from '../lib/copy';
import { useToast } from '../lib/toast';
import { SPECIALISTS, type Message, type Project, type Stance } from './types';
import { allConcerns, findMessage, fmtTime, now, queue, record, speakerName, specialist, uid } from './helpers';
import { Avatar } from './Avatar';
import { ConcernChip } from './Concerns';
import { Spinner } from './ui';
import type { StageProps } from './Workspace';

const ROUNDS = [
  { n: 1, label: 'Critique', hint: 'Independent positions — nobody has read anyone else yet.' },
  { n: 2, label: 'Challenge', hint: 'Everyone responds to specific points, and must disagree with at least one.' },
  { n: 3, label: 'Converge', hint: 'Revised positions and a vote. Remaining disagreements are kept, not hidden.' },
] as const;

export const discussionAsk = (p: Project) => `run the Studio discussion for ${p.title}`;

export function Discussion({ p, update }: Pick<StageProps, 'p' | 'update'>) {
  const d = p.discussion;
  const latest = d.rounds.length ? Math.max(...d.rounds.map((r) => r.n)) : 0;
  const [round, setRound] = useState<number>(latest || 1);
  useEffect(() => setRound(latest || 1), [latest]);
  const r = d.rounds.find((x) => x.n === round);

  const requestRound = (n: 1 | 2 | 3) =>
    update(
      (x) => {
        x.discussion.status = 'requested';
        x.discussion.nextRound = n;
        queue(x, 'discussion_round', n);
      },
      { now: true },
    );

  return (
    <div className="flex flex-col gap-5">
      <StatusBanner p={p} latest={latest} onRequest={requestRound} />
      {d.status === 'concluded' && d.conclusion && <ConclusionCard p={p} update={update} />}

      {d.rounds.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Discussion rounds">
            {ROUNDS.map((x) => {
              const has = d.rounds.some((y) => y.n === x.n);
              const on = round === x.n;
              return (
                <button
                  key={x.n}
                  role="tab"
                  aria-selected={on}
                  disabled={!has}
                  onClick={() => setRound(x.n)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-[13px] font-medium transition-colors ${on ? 'border-[#42523b] bg-tab-active text-tab-active-text' : has ? 'border-line bg-surface text-muted hover:text-ink' : 'cursor-not-allowed border-dashed border-line text-[#5a6563]'}`}
                >
                  <span className="font-mono text-[11px]">0{x.n}</span> {x.label}
                  {!has && <span className="text-[11px] font-normal">· not run</span>}
                </button>
              );
            })}
          </div>
          <p className="text-[12.5px] text-muted">
            Round {round} · {ROUNDS[round - 1].hint}
          </p>
          <ol className="flex flex-col gap-3">
            {r?.messages.map((m) => (
              <li key={m.id}>
                <MessageCard p={p} m={m} />
              </li>
            ))}
          </ol>
        </section>
      )}

      {d.status === 'awaiting_you' && round === latest && <Composer onSend={(text) => update((x) => void x.discussion.rounds.find((y) => y.n === latest)!.messages.push({ id: uid('m-'), by: 'you', text, at: now() }), { now: true })} next={latest + 1} />}
    </div>
  );
}

function StatusBanner({ p, latest, onRequest }: { p: Project; latest: number; onRequest: (n: 1 | 2 | 3) => void }) {
  const d = p.discussion;
  const toast = useToast();
  const ask = discussionAsk(p);
  const copy = async () => {
    await copyText(ask);
    toast('Copied the instruction for Claude Code');
  };
  const instructions = (
    <p className="text-[13px] leading-relaxed text-[#b9c6d8]">
      Ask Claude Code: <span className="font-mono text-[12.5px] text-ink">“{ask}”</span>. The six specialists are separate agents; results appear here when you come back to this window.
    </p>
  );
  if (d.status === 'not_started')
    return (
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-[linear-gradient(140deg,#1d2421,#191e1e_60%)] p-6">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {SPECIALISTS.map((s) => (
              <Avatar key={s.id} id={s.id} size={40} ring />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-display text-[22px] font-medium tracking-[-0.02em]">The team hasn’t discussed this yet.</h3>
          <p className="max-w-[640px] text-[13px] leading-relaxed text-muted">
            Six specialists, three rounds. First independent positions, then a challenge round where everyone must disagree with at least one point, then a vote. Between rounds you can add facts, answer questions or overrule — later rounds have to take you into account.
          </p>
          {p.directions.length < 2 && <p className="text-[12.5px] text-[#f5a656]">Works best once both directions are in — right now there {p.directions.length === 1 ? 'is one' : 'are none'}.</p>}
        </div>
        <button className="btn btn-primary h-10 self-start px-4" onClick={() => onRequest(1)}>
          <Users size={15} /> Ask the team to discuss
        </button>
      </section>
    );
  if (d.status === 'requested' || d.status === 'running') {
    const n = d.nextRound ?? latest + 1;
    return (
      <section className="flex items-start gap-4 rounded-2xl border border-[#3c4d66] bg-[#1a212b] p-5" role="status">
        <span className="mt-0.5">
          <Spinner size={20} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h3 className="text-[14.5px] font-semibold text-ink">{d.status === 'running' ? `Round ${n} is running…` : `Queued. Round ${n} is waiting for Claude Code.`}</h3>
          {instructions}
        </div>
        <button className="btn shrink-0" onClick={copy}>
          <Copy size={14} /> Copy
        </button>
      </section>
    );
  }
  if (d.status === 'awaiting_you') {
    const next = Math.min(3, latest + 1) as 1 | 2 | 3;
    return (
      <section className="flex items-center gap-4 rounded-2xl border border-[#5c4a22] bg-[#211e15] p-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#3a3017] text-[#f1c45c]">
          <MessagesSquare size={17} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-[14.5px] font-semibold text-ink">
            Round {latest} done. Add anything, then ask for round {next}.
          </h3>
          <p className="text-[12.5px] text-[#d9c08a]">Your messages carry authority: the next round must take them into account.</p>
        </div>
        <button className="btn btn-primary h-10 shrink-0 px-4" onClick={() => onRequest(next)}>
          Ask for round {next} <ArrowRight size={15} />
        </button>
      </section>
    );
  }
  return null;
}

const STANCE: Record<Stance['kind'], { verb: string; cls: string }> = {
  agree: { verb: 'Agrees with', cls: 'border-quiet-border/50 bg-quiet/40 text-quiet-text' },
  disagree: { verb: 'Disagrees with', cls: 'border-[#7a3030] bg-[#2a1818] text-[#ffb4b4]' },
  build: { verb: 'Builds on', cls: 'border-[#3c4d66] bg-[#1d2633] text-[#b8cdee]' },
};

function MessageCard({ p, m }: { p: Project; m: Message }) {
  const you = m.by === 'you';
  const who = you ? null : specialist(m.by as Exclude<Message['by'], 'you'>);
  return (
    <article className={`flex gap-3.5 rounded-2xl border p-4 ${you ? 'border-accent/45 bg-[#1b221a]' : 'border-line bg-surface'}`}>
      <Avatar id={m.by} size={40} />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <header className="flex items-baseline gap-2">
          <span className="text-[13.5px] font-semibold">{you ? 'You' : who!.name}</span>
          <span className="text-[12px] text-muted">{you ? 'Project owner' : who!.role}</span>
          {m.vote && <span className="ml-1 rounded-md bg-accent px-1.5 py-[2px] text-[10.5px] font-bold text-on-accent">Votes {m.vote}</span>}
          <span className="ml-auto text-[11px] text-muted">{fmtTime(m.at)}</span>
        </header>
        <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-ink">{m.text}</p>
        {!!m.stances?.length && (
          <ul className="flex flex-col gap-1.5">
            {m.stances.map((s, k) => {
              const target = findMessage(p, s.to);
              const st = STANCE[s.kind];
              return (
                <li key={k} className={`flex max-w-full items-start gap-2 self-start rounded-lg border px-2.5 py-1.5 text-[12px] leading-snug ${st.cls}`}>
                  <CornerDownRight size={13} className="mt-px shrink-0 opacity-70" />
                  <span>
                    <span className="font-semibold">
                      {st.verb} {!target ? 'an earlier point' : target.by === 'you' ? 'your note' : speakerName(target.by)}
                    </span>{' '}
                    — {s.reason}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {!!m.concerns?.length && (
          <ul className="flex flex-col gap-1.5 border-t border-line pt-2.5">
            {m.concerns.map((c) => (
              <li key={c.id}>
                <ConcernChip c={c} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

function Composer({ onSend, next }: { onSend: (t: string) => void; next: number }) {
  const [text, setText] = useState('');
  const id = useId();
  return (
    <section className="flex gap-3.5 rounded-2xl border border-dashed border-accent/40 p-4">
      <Avatar id="you" size={40} />
      <div className="flex flex-1 flex-col gap-2.5">
        <label htmlFor={id} className="text-[13px] font-medium">
          Add a fact, answer, or overrule before the next round
        </label>
        <textarea id={id} className="field h-auto resize-y py-2 leading-relaxed" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Legal confirmed we can’t show the price before login — design for that." />
        <div className="flex items-center gap-3">
          <button
            className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!text.trim()}
            onClick={() => {
              onSend(text.trim());
              setText('');
            }}
          >
            Add to the discussion
          </button>
          <span className="text-[12px] text-muted">Round {next} reads it before anyone speaks.</span>
        </div>
      </div>
    </section>
  );
}

function ConclusionCard({ p, update }: Pick<StageProps, 'p' | 'update'>) {
  const c = p.discussion.conclusion!;
  const rec = p.directions.find((x) => x.id === c.recommendation);
  const blockers = allConcerns(p).filter((x) => x.severity === 'blocker' && (x.disposition === 'open' || x.disposition === 'change_requested'));
  const decided = [...p.decisions].reverse().find((x) => x.stage === 'deliver');
  const [editing, setEditing] = useState(!decided);
  const [pick, setPick] = useState<'A' | 'B'>(p.chosen ?? c.recommendation);
  const [why, setWhy] = useState('');
  const rid = useId();
  const tally = (v: 'A' | 'B') => Object.values(c.votes).filter((x) => x === v).length;

  const save = () => {
    if (!why.trim()) return;
    update(
      (d) => {
        d.chosen = pick;
        d.rationale = why.trim();
        const dir = d.directions.find((x) => x.id === pick);
        record(d, { stage: 'deliver', question: 'Which direction goes to handover?', choice: `Direction ${pick}${dir ? ` · ${dir.title}` : ''}${pick !== c.recommendation ? ' (against the team’s recommendation)' : ''}`, rationale: why.trim() });
      },
      { now: true },
    );
    setEditing(false);
    setWhy('');
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-accent/40 bg-[#1a201b]">
      <div className="flex flex-col gap-4 p-6">
        <span className="label-caps !text-accent/90">Conclusion · after three rounds</span>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="font-display text-[26px] font-medium leading-tight tracking-[-0.025em]">
              The team recommends Direction {c.recommendation}
              {rec && <span className="text-muted"> · {rec.title}</span>}
            </h3>
            <p className="max-w-[720px] text-[13.5px] leading-relaxed text-[#c6cec3]">{c.why}</p>
          </div>
          <div className="flex items-baseline gap-3 font-display" aria-label={`Votes: ${tally('A')} for A, ${tally('B')} for B`}>
            {(['A', 'B'] as const).map((v) => (
              <span key={v} className="flex items-baseline gap-1.5">
                <span className={`text-[30px] font-medium leading-none ${v === c.recommendation ? 'text-accent' : 'text-ink'}`}>{tally(v)}</span>
                <span className="text-[12px] text-muted">for {v}</span>
              </span>
            ))}
          </div>
        </div>
        <ul className="flex flex-wrap gap-3" aria-label="Votes">
          {SPECIALISTS.map((s) => {
            const v = c.votes[s.id];
            return (
              <li key={s.id} className="flex items-center gap-2 rounded-full border border-line bg-canvas/60 py-1 pl-1 pr-3">
                <Avatar id={s.id} size={24} />
                <span className="text-[12px] text-muted">{s.name}</span>
                <span className={`font-display text-[13px] font-semibold ${v === c.recommendation ? 'text-accent' : v ? 'text-[#f5a656]' : 'text-muted'}`}>{v ?? '—'}</span>
              </li>
            );
          })}
        </ul>
        {p.discussion.ranOnVersion !== undefined && p.contextVersion > p.discussion.ranOnVersion && (
          <p className="flex items-center gap-2 rounded-lg border border-[#7a5a20] bg-[#2a2214] px-3 py-2 text-[12.5px] text-[#f5d28a]">
            <AlertTriangle size={14} /> The brief changed after this discussion (v{p.discussion.ranOnVersion} → v{p.contextVersion}). Its conclusion may be out of date; ask the team to discuss again.
          </p>
        )}
        {blockers.length > 0 && (
          <p className="flex items-center gap-2 rounded-lg border border-[#7a3030] bg-[#2a1818] px-3 py-2 text-[12.5px] text-[#ffb4b4]">
            <AlertTriangle size={14} /> {blockers.length} blocker concern{blockers.length > 1 ? 's are' : ' is'} still open — this is a majority, not consensus.
          </p>
        )}
      </div>
      <div className="grid gap-px border-t border-line bg-line lg:grid-cols-3">
        <div className="flex flex-col gap-2.5 bg-[#1a201b] p-5">
          <span className="label-caps">Agreed</span>
          <ul className="flex flex-col gap-2">
            {c.agreed.map((a) => (
              <li key={a} className="flex gap-2 text-[12.5px] leading-relaxed text-ink">
                <Check size={13} className="mt-[3px] shrink-0 text-accent" /> {a}
              </li>
            ))}
            {!c.agreed.length && <li className="text-[12.5px] text-muted">Nothing recorded.</li>}
          </ul>
        </div>
        <div className="flex flex-col gap-2.5 bg-[#1f1c17] p-5">
          <span className="label-caps !text-[#f5a656]">Minority report</span>
          {c.minority.length ? (
            <ul className="flex flex-col gap-2.5">
              {c.minority.map((m, k) => (
                <li key={k} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink">
                  <Avatar id={m.by} size={24} />
                  <span>
                    <span className="font-semibold">{specialist(m.by).name}:</span> {m.point}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12.5px] text-muted">No disagreement survived round 3.</p>
          )}
        </div>
        <div className="flex flex-col gap-2.5 bg-[#1a201b] p-5">
          <span className="label-caps">Open questions for you</span>
          <ul className="flex flex-col gap-2">
            {c.openQuestions.map((q) => (
              <li key={q} className="flex gap-2 text-[12.5px] leading-relaxed text-ink">
                <span className="mt-[7px] size-1 shrink-0 rounded-full bg-[#f1c45c]" /> {q}
              </li>
            ))}
            {!c.openQuestions.length && <li className="text-[12.5px] text-muted">None.</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-line p-5">
        {!editing && decided ? (
          <div className="flex items-center gap-3">
            <Check size={16} className="text-accent" />
            <span className="min-w-0 flex-1 text-[13px]">
              <span className="font-medium">Your decision:</span> {decided.choice} — <span className="text-muted">{decided.rationale}</span>
            </span>
            <button className="btn" onClick={() => setEditing(true)}>
              Change
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <span className="text-[13px] font-medium">Record your decision — the conclusion is advice, the call is yours.</span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="seg-group" role="radiogroup" aria-label="Decision">
                {(['A', 'B'] as const).map((v) => (
                  <button key={v} role="radio" aria-checked={pick === v} data-active={pick === v} className="seg" onClick={() => setPick(v)}>
                    Direction {v}
                    {v === c.recommendation && <span className="text-[11px] opacity-70">· recommended</span>}
                  </button>
                ))}
              </div>
              <label htmlFor={rid} className="sr-only">
                Rationale
              </label>
              <input id={rid} className="field min-w-[280px] flex-1" value={why} onChange={(e) => setWhy(e.target.value)} placeholder={pick === c.recommendation ? 'Why you agree — required' : 'Why you are overruling the team — required'} onKeyDown={(e) => e.key === 'Enter' && save()} />
              <button className="btn btn-primary h-9 disabled:cursor-not-allowed disabled:opacity-50" disabled={!why.trim()} onClick={save}>
                Record decision
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
