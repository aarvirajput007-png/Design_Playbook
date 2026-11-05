import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Images, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import type { Project } from '../studio/types';
import type { TasteLibrary } from '../taste/types';
import { Modal, Spinner, Waiting } from '../studio/ui';
import { boardIdFor, PATTERN_JOBS, type Brain, type DriftDecision, type DriftFinding, type LearnedRule, type PatternJob, type PatternRule, type RuleStatus, type ScreenState } from './types';

const tasteFile = (f: string) => `/api/taste/file/${f.split('/').pop()}`;
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const newId = () => `r-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** One line for the rail and the overview: what the brain holds right now. */
export function brainSummary(b: Brain): string {
  const m = b.measured;
  const open = b.drift.filter((d) => !b.decisions[d.id]).length;
  const parts = [m ? `${m.components.length || m.repeated.length} ${m.components.length ? 'components' : 'repeated roles'}` : 'no Board yet', `${b.learned.filter((r) => r.status !== 'rejected').length} rules`];
  if (open) parts.push(`${open} drift`);
  return parts.join(' · ');
}

export function useBrain(id: string) {
  const [brain, setBrain] = useState<Brain | null>(null);
  const [error, setError] = useState('');
  const load = useCallback((refresh = false) => api.brain(id, refresh).then(setBrain).catch((e) => setError(String(e))), [id]);
  useEffect(() => {
    load();
  }, [load]);
  return { brain, error, reload: load, setBrain };
}

/** #/studio/<id>/brain — Told, Measured, Drift and Learned for one project. */
export function BrainPage({ p, onProject }: { p: Project; onProject: (patch: Partial<Project>) => Promise<void> }) {
  const toast = useToast();
  const { brain, error, reload, setBrain } = useBrain(p.id);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);

  const save = async (patch: Partial<Pick<Brain, 'learned' | 'decisions' | 'patterns' | 'status'>>) => {
    if (!brain) return;
    const optimistic = { ...brain, ...patch };
    setBrain(optimistic);
    try {
      setBrain(await api.saveBrain(p.id, patch));
    } catch (e) {
      toast(`Could not save: ${e}`);
      reload();
    }
  };
  const remeasure = async () => {
    setBusy(true);
    await reload(true);
    setBusy(false);
    toast('Measured the Board again');
  };

  if (error) return <div className="px-8 py-10 text-[13px] text-[#f97066]">Could not load the brain ({error}). Is the API running?</div>;
  if (!brain)
    return (
      <div className="flex items-center gap-3 px-8 py-10 text-[13px] text-muted">
        <Spinner /> Reading the project…
      </div>
    );
  const m = brain.measured;
  const open = brain.drift.filter((d) => !brain.decisions[d.id]);
  const decided = brain.drift.filter((d) => brain.decisions[d.id]);

  const decide = (f: DriftFinding, choice: DriftDecision['choice']) => {
    const now = new Date().toISOString();
    const decisions = { ...brain.decisions, [f.id]: { choice, at: now } };
    const learned = choice === 'ignore' ? brain.learned : [...brain.learned, { id: newId(), text: f.rules[choice], status: 'confirmed' as const, source: { kind: 'drift' as const, ref: f.id, quote: f.title, by: 'owner' }, createdAt: now, updatedAt: now }];
    save({ decisions, learned });
  };
  const setRules = (learned: LearnedRule[]) => save({ learned });

  return (
    <div className="flex flex-col gap-8 px-8 pb-16 pt-6 max-lg:px-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Stat value={m ? m.screens.length : 0} label="screens" />
          <Stat value={m ? m.components.length : 0} label="components" />
          <Stat value={m ? m.repeated.length : 0} label="repeated roles" />
          <Stat value={brain.learned.filter((r) => r.status === 'confirmed').length} label="confirmed rules" />
          <Stat value={open.length} label="to decide" accent={open.length > 0} />
          <span className="ml-auto flex items-center gap-2">
            <button className="btn h-9" onClick={remeasure} disabled={busy}>
              <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Measure again
            </button>
            <a className="btn h-9" href={`#/board/${boardIdFor(p.id)}`}>
              Open Board <ArrowUpRight size={14} />
            </a>
          </span>
        </div>
        <span className="text-[12px] text-muted">{m ? `From the Board · measured ${when(m.measuredAt)} · ${m.nodes.toLocaleString()} layers · rebuilt whenever the brief or the Board changes` : 'No Board for this project yet; Told fills in from the brief and the kit, Measured appears once the design lands on the Board.'}</span>
      </div>

      <Standing brain={brain} />

      {open.length > 0 && (
        <Section title="Decide" sub="Where what you told the team and what the Board shows disagree. Your choice becomes a confirmed rule.">
          <div className="grid gap-3 lg:grid-cols-2">
            {open.map((f) => (
              <article key={f.id} className="flex flex-col gap-3 rounded-2xl border border-accent/40 bg-[#1d2420] p-5">
                <div>
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{f.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{f.detail}</p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <button className="btn btn-primary h-8" onClick={() => decide(f, 'kit')} title={f.rules.kit}>
                    {brain.told.kit ? 'Kit wins' : 'System wins'}
                  </button>
                  <button className="btn h-8" onClick={() => decide(f, 'board')} title={f.rules.board}>
                    Board wins
                  </button>
                  <button className="btn h-8" onClick={() => decide(f, 'ignore')}>
                    Ignore
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      <Patterns brain={brain} onChange={(patterns) => save({ patterns })} />

      <Section title="Told" sub="What you gave the team. Edit it in the brief, the Styles kit or the Taste shelf; it is only read here.">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Card label="The brief">
            <dl className="grid gap-3 text-[13px] leading-relaxed">
              {(
                [
                  ['Problem', brain.told.brief.problem],
                  ['Audience', brain.told.brief.audience],
                  ['Scope', brain.told.brief.scope],
                  ['Not now', brain.told.brief.exclusions],
                  ['Success', brain.told.brief.success],
                ] as const
              )
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[88px_1fr] gap-3">
                    <dt className="label-caps pt-0.5">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              {brain.told.intents.length > 0 && (
                <div className="grid grid-cols-[88px_1fr] gap-3">
                  <dt className="label-caps pt-0.5">Intents</dt>
                  <dd className="flex flex-col gap-1">
                    {brain.told.intents.map((i) => (
                      <span key={i}>{i}</span>
                    ))}
                  </dd>
                </div>
              )}
              {!brain.told.brief.problem && <p className="text-muted">The brief has not been drafted yet.</p>}
            </dl>
          </Card>
          <div className="flex flex-col gap-5">
            <Card label={brain.told.kit ? `${brain.told.kit.name} kit` : 'Kit'} aside={brain.told.kit && <a className="text-[12px] font-medium text-muted hover:text-ink" href={`#/styles/${brain.told.kit.id}`}>Open ↗</a>}>
              {brain.told.kit ? (
                <div className="flex flex-col gap-3 text-[13px]">
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(brain.told.kit.colors)
                      .filter(([, v]) => /^#/.test(v))
                      .map(([k, v]) => (
                        <span key={k} className="flex items-center gap-1.5 rounded-md border border-line px-1.5 py-1 text-[11.5px]" title={v}>
                          <span className="size-3.5 rounded-sm ring-1 ring-black/20" style={{ background: v }} /> {k}
                        </span>
                      ))}
                  </div>
                  <div className="text-muted">
                    {brain.told.kit.fonts.display} + {brain.told.kit.fonts.body}
                    {brain.told.kit.fonts.mono ? ` · ${brain.told.kit.fonts.mono}` : ''} · radius {Object.values(brain.told.kit.radius).join(' / ')} · spacing {Object.values(brain.told.kit.spacing).join(' / ')}
                  </div>
                </div>
              ) : (
                <p className="text-[13px] text-muted">No kit chosen. Pick a brand kit on the brief so the team has tokens to follow.</p>
              )}
            </Card>
            <Card
              label="Taste for this project"
              aside={
                <button className="flex items-center gap-1 text-[12px] font-medium text-muted hover:text-ink" onClick={() => setPicking(true)}>
                  <Images size={13} /> Choose
                </button>
              }
            >
              {brain.told.taste.length ? (
                <ul className="grid grid-cols-2 gap-3">
                  {brain.told.taste.map((t) => (
                    <li key={t.id} className="flex flex-col gap-1.5">
                      {t.file ? <img src={tasteFile(t.file)} alt="" className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/20" /> : <div className="aspect-[4/3] w-full rounded-lg bg-thumb" />}
                      <span className="truncate text-[12.5px] font-medium">{t.name}</span>
                      {(t.note || t.traits.length > 0) && <span className="line-clamp-2 text-[11.5px] leading-snug text-muted">{t.note || t.traits.join(' · ')}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted">No references chosen. Pick the screens from your Taste shelf that show what you expect here.</p>
              )}
            </Card>
          </div>
        </div>
      </Section>

      <Section title="Measured" sub={m ? 'What the Board contains, read by code. Nothing here is typed in.' : 'Appears once the design lands on the Board.'}>
        {m && (
          <div className="grid gap-5 xl:grid-cols-2">
            <Card label={`Screens · ${m.screens.length}`}>
              <ul className="flex max-h-[320px] flex-col gap-1 overflow-y-auto text-[13px]">
                {m.pages.map((pg) => (
                  <li key={pg.id} className="flex flex-col gap-1">
                    <span className="label-caps pt-2">{pg.name}</span>
                    {m.screens
                      .filter((s) => s.page === pg.id)
                      .map((s) => (
                        <span key={s.id} className="flex items-baseline gap-3">
                          <span className="min-w-0 flex-1 truncate">{s.name}</span>
                          <span className="font-mono text-[11px] text-muted">
                            {s.w}×{s.h}
                          </span>
                        </span>
                      ))}
                  </li>
                ))}
              </ul>
            </Card>
            <Card label={m.components.length ? `Components · ${m.components.length}` : `Repeated roles · ${m.repeated.length}`}>
              {m.components.length ? (
                <Table head={['Component', 'Variants', 'Instances', 'On']} rows={m.components.map((c) => [c.name, c.variants.length ? c.variants.join(', ') : c.props.join(', ') || '—', String(c.instances), c.pages.join(', ') || '—'])} />
              ) : (
                <>
                  <p className="mb-3 text-[12.5px] leading-relaxed text-muted">Nothing on this Board is a component yet. These frame roles repeat, so they are the vocabulary an agent should reuse.</p>
                  <Table head={['Role', 'Count', 'Sizes', 'For example']} rows={m.repeated.slice(0, 16).map((r) => [r.role, String(r.count), r.sizes.join(', '), r.samples.map((s) => s.name).join(' · ')])} />
                </>
              )}
            </Card>
            <Card label={`Text styles · ${m.textStyles.filter((t) => t.uses).length} in use`}>
              <Table head={['Style', 'Spec', 'Uses']} rows={m.textStyles.filter((t) => t.uses).slice(0, 14).map((t) => [t.name, `${t.family} ${t.size}/${t.weight}`, String(t.uses)])} />
              {m.adhocText.length > 0 && <p className="mt-3 text-[12px] text-muted">Plus {m.adhocText.reduce((a, t) => a + t.count, 0)} text layers with no style.</p>}
              <p className="mt-3 text-[12px] text-muted">Faces: {m.fonts.map((f) => `${f.family} ×${f.count}`).join(', ')}</p>
            </Card>
            <Card label={`Colours · ${m.colours.length}`}>
              <ul className="flex flex-wrap gap-2">
                {m.colours.slice(0, 24).map((c) => (
                  <li key={c.hex} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-[11.5px]" title={c.style ?? c.hex}>
                    <span className="size-5 rounded-md ring-1 ring-black/20" style={{ background: c.hex }} />
                    <span className="font-mono">{c.hex}</span>
                    <span className="text-muted">×{c.count}</span>
                    {c.inKit === false && <span className="rounded-sm bg-[#3a2a1d] px-1 text-[10px] uppercase tracking-wide text-[#f0b07a]">off kit</span>}
                  </li>
                ))}
              </ul>
            </Card>
            <Card label="Spacing and shape">
              <div className="grid gap-4 text-[12.5px] sm:grid-cols-3">
                {(
                  [
                    ['Gaps', m.gaps],
                    ['Padding', m.pads],
                    ['Radius', m.radii],
                  ] as const
                ).map(([l, vals]) => (
                  <div key={l} className="flex flex-col gap-1.5">
                    <span className="label-caps">{l}</span>
                    {vals.slice(0, 7).map((v) => (
                      <span key={v.v} className="flex items-center gap-2">
                        <span className="h-2 rounded-sm bg-[#f9a8d4]" style={{ width: Math.min(96, v.v * 2) }} />
                        <span className="font-mono">{v.v}</span>
                        <span className="ml-auto text-muted">×{v.count}</span>
                      </span>
                    ))}
                    {!vals.length && <span className="text-muted">none</span>}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] text-muted">
                {m.images} images · {m.icons} icons · {m.comments.total} comments, {m.comments.owner} yours ({m.comments.open} open)
              </p>
            </Card>
          </div>
        )}
      </Section>

      <Learned brain={brain} onChange={setRules} />

      {picking && (
        <TastePicker
          chosen={p.taste?.refs ?? []}
          onClose={() => setPicking(false)}
          onSave={async (refs) => {
            await onProject({ taste: { refs } });
            setPicking(false);
            await reload(true);
          }}
        />
      )}
    </div>
  );
}

function Stat({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className={`font-display text-[22px] font-medium leading-none tabular-nums ${accent ? 'text-accent' : 'text-ink'}`}>{value}</span>
      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{label}</span>
    </span>
  );
}
function Section({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3">
        <h2 className="font-display text-[22px] font-medium tracking-[-0.02em]">{title}</h2>
        {sub && <p className="text-[13px] text-muted">{sub}</p>}
      </div>
      {children}
    </section>
  );
}
function Card({ label, aside, children }: { label: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="label-caps">{label}</span>
        {aside}
      </div>
      {children}
    </section>
  );
}
function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  if (!rows.length) return <p className="text-[13px] text-muted">Nothing yet.</p>;
  return (
    <div className="max-h-[360px] overflow-auto">
      <table className="w-full text-[12.5px]">
        <thead>
          <tr className="text-left">
            {head.map((h) => (
              <th key={h} className="label-caps border-b border-line pb-2 pr-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line/60 align-top last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`py-1.5 pr-3 ${j === 0 ? 'font-medium' : 'text-muted'} ${j === 1 || j === 3 ? 'max-w-[260px] truncate' : ''}`} title={c}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const STATUS: { id: RuleStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'proposed', label: 'Proposed' },
  { id: 'rejected', label: 'Rejected' },
];
const SOURCE_LABEL = { comment: 'from a Board comment', run: 'proposed by a run', owner: 'you wrote it', drift: 'a drift decision' };

function Learned({ brain, onChange }: { brain: Brain; onChange: (rules: LearnedRule[]) => void }) {
  const [filter, setFilter] = useState<RuleStatus | 'all'>('all');
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const rules = brain.learned.filter((r) => filter === 'all' || r.status === filter);
  const now = () => new Date().toISOString();
  const update = (id: string, patch: Partial<LearnedRule>) => onChange(brain.learned.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now() } : r)));
  const add = (text: string, source: LearnedRule['source']) => {
    const t = text.trim();
    if (!t) return;
    onChange([...brain.learned, { id: newId(), text: t, status: 'confirmed', source, createdAt: now(), updatedAt: now() }]);
  };
  // owner comments on the Board that no rule mentions yet
  const inbox = useMemo(() => {
    const used = new Set(brain.learned.map((r) => r.source.ref));
    return (brain.measured?.ownerComments ?? []).filter((c) => !used.has(c.id) && !c.resolved);
  }, [brain]);

  return (
    <Section title="Learned" sub="Rules the team follows on this project. Confirm what an agent proposed, or write your own.">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="seg-group" role="tablist" aria-label="Rule status">
              {STATUS.map((s) => (
                <button key={s.id} role="tab" className="seg" aria-selected={filter === s.id} data-active={filter === s.id} onClick={() => setFilter(s.id)}>
                  {s.label}
                  <span className="seg-count">{s.id === 'all' ? brain.learned.length : brain.learned.filter((r) => r.status === s.id).length}</span>
                </button>
              ))}
            </div>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add(draft, { kind: 'owner', by: 'owner' });
              setDraft('');
            }}
          >
            <input className="field" placeholder="A rule in one sentence, e.g. “Primary buttons are 40px tall, never 36.”" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button className="btn btn-primary h-9 shrink-0" type="submit" disabled={!draft.trim()}>
              <Plus size={14} /> Add rule
            </button>
          </form>
          {rules.length === 0 && <p className="py-4 text-[13px] text-muted">{brain.learned.length ? 'No rules with that status.' : 'No rules yet. They come from your Board comments, drift decisions and runs that learned something.'}</p>}
          <ul className="flex flex-col gap-2">
            {rules.map((r) => (
              <li key={r.id} className={`flex flex-col gap-2 rounded-xl border p-4 ${r.status === 'rejected' ? 'border-line/60 opacity-60' : r.status === 'proposed' ? 'border-accent/40' : 'border-line'} bg-surface`}>
                {editing === r.id ? (
                  <textarea
                    className="field min-h-[64px] py-2"
                    autoFocus
                    defaultValue={r.text}
                    onBlur={(e) => {
                      if (e.target.value.trim() && e.target.value !== r.text) update(r.id, { text: e.target.value.trim() });
                      setEditing(null);
                    }}
                  />
                ) : (
                  <button className="text-left text-[13.5px] leading-relaxed" onClick={() => setEditing(r.id)} title="Edit">
                    {r.text}
                  </button>
                )}
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                  <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] ${r.status === 'confirmed' ? 'bg-[#2b372d] text-[#c5d5bd]' : r.status === 'proposed' ? 'bg-accent/15 text-accent' : 'bg-hover text-muted'}`}>{r.status}</span>
                  <span>{SOURCE_LABEL[r.source.kind]}</span>
                  {r.source.quote && <span className="truncate italic">“{r.source.quote}”</span>}
                  <span className="ml-auto">{when(r.updatedAt)}</span>
                  <span className="flex items-center gap-0.5">
                    {r.status !== 'confirmed' && (
                      <button className="icon-btn" title="Confirm" aria-label="Confirm rule" onClick={() => update(r.id, { status: 'confirmed' })}>
                        <Check size={14} />
                      </button>
                    )}
                    {r.status !== 'rejected' && (
                      <button className="icon-btn" title="Reject: never propose again" aria-label="Reject rule" onClick={() => update(r.id, { status: 'rejected' })}>
                        <X size={14} />
                      </button>
                    )}
                    <button className="icon-btn hover:text-[#f97066]" title="Delete" aria-label="Delete rule" onClick={() => onChange(brain.learned.filter((x) => x.id !== r.id))}>
                      <Trash2 size={14} />
                    </button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Card label={`Board comments to turn into rules · ${inbox.length}`}>
          {inbox.length === 0 ? (
            <p className="text-[13px] text-muted">Every open comment of yours on the Board is covered. New ones show up here.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {inbox.slice(0, 12).map((c) => (
                <li key={c.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
                  <p className="text-[13px] leading-relaxed">“{c.text}”</p>
                  <div className="flex items-center gap-2 text-[11.5px] text-muted">
                    <span>
                      {c.page} · {when(c.at)}
                    </span>
                    <button className="btn ml-auto h-7 !px-2 text-[12px]" onClick={() => add(c.text, { kind: 'comment', ref: c.id, quote: c.text, by: c.author })}>
                      Make it a rule
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </Section>
  );
}

function TastePicker({ chosen, onClose, onSave }: { chosen: string[]; onClose: () => void; onSave: (refs: string[]) => Promise<void> }) {
  const [lib, setLib] = useState<TasteLibrary | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set(chosen));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch('/api/taste')
      .then((r) => r.json())
      .then(setLib)
      .catch(() => setLib({ about: '', references: [] }));
  }, []);
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <Modal labelledBy="taste-pick" onClose={onClose} className="w-full max-w-[960px]">
      <div className="flex items-center gap-3 border-b border-line px-6 py-4">
        <h2 id="taste-pick" className="text-[16px] font-semibold">
          Which references show what you expect here?
        </h2>
        <span className="text-[12.5px] text-muted">{sel.size} chosen</span>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-6">
        {!lib ? (
          <Spinner />
        ) : lib.references.length === 0 ? (
          <Waiting title="The Taste shelf is empty.">Add references on the Taste page first.</Waiting>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
            {lib.references.map((r) => {
              const still = r.files.find((f) => /\.(jpe?g|png|webp)$/i.test(f));
              const on = sel.has(r.id);
              return (
                <li key={r.id}>
                  <button className={`flex w-full flex-col gap-2 rounded-xl p-2 text-left transition-colors ${on ? 'bg-tab-active ring-2 ring-accent' : 'hover:bg-hover'}`} onClick={() => toggle(r.id)} aria-pressed={on}>
                    {still ? <img src={tasteFile(still)} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" /> : <div className="aspect-[4/3] w-full rounded-lg bg-thumb" />}
                    <span className="truncate text-[12.5px] font-medium">{r.name}</span>
                    {r.traits.length > 0 && <span className="truncate text-[11.5px] text-muted">{r.traits.join(' · ')}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
        <button className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn btn-primary"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await onSave([...sel]);
            setSaving(false);
          }}
        >
          <Check size={14} /> Use these
        </button>
      </div>
    </Modal>
  );
}

const STATE: Record<ScreenState, { label: string; tone: string }> = {
  planned: { label: 'Planned', tone: 'bg-hover text-muted' },
  designing: { label: 'Designing', tone: 'bg-[#2a3346] text-[#a9c1ef]' },
  'in-review': { label: 'In review', tone: 'bg-[#3a3322] text-[#f0d58c]' },
  'on-bar': { label: 'On the bar', tone: 'bg-[#2b372d] text-[#c5d5bd]' },
  approved: { label: 'Approved', tone: 'bg-accent/20 text-accent' },
};

/** Where the project stands: kept by Noor after every review, read by everyone before starting. */
function Standing({ brain }: { brain: Brain }) {
  const st = brain.status;
  return (
    <Section title="Where the project stands" sub="Kept current by Noor after every review, so the team and the director start from the same picture.">
      {!st ? (
        <p className="text-[13px] text-muted">No status yet. Noor writes it at the first review: every screen, its state and score, what's happening now and what's next.</p>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <Card label="Now and next" aside={<span className="text-[11.5px] text-muted">{st.by} · {when(st.updatedAt)}</span>}>
            <dl className="grid gap-3 text-[13px] leading-relaxed">
              <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3">
                <dt className="label-caps pt-0.5">Now</dt>
                <dd>{st.now}</dd>
              </div>
              <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3">
                <dt className="label-caps pt-0.5">Next</dt>
                <dd>{st.next}</dd>
              </div>
              {st.openDecisions.length > 0 && (
                <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3">
                  <dt className="label-caps pt-0.5 !text-accent">Yours</dt>
                  <dd>
                    <ul className="flex list-disc flex-col gap-1 pl-4">
                      {st.openDecisions.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </Card>
          <Card label={`Screens · ${st.screens.length}`}>
            <ul className="flex flex-col divide-y divide-line text-[13px]">
              {st.screens.map((sc, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto_40px] items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-medium">{sc.name}</span>
                    {sc.note && <span className="text-[12px] leading-snug text-muted">{sc.note}</span>}
                  </span>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] ${STATE[sc.state].tone}`}>{STATE[sc.state].label}</span>
                  <span className="text-right font-mono text-[12.5px] text-muted" title="Noor's latest score">
                    {sc.score != null ? `${sc.score}/10` : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </Section>
  );
}

/** One answer per interaction job: the rhythm every screen follows. */
function Patterns({ brain, onChange }: { brain: Brain; onChange: (p: PatternRule[]) => void }) {
  const list = brain.patterns ?? [];
  const [editing, setEditing] = useState<PatternJob | null>(null);
  const byJob = new Map(list.map((p) => [p.job, p]));
  const now = () => new Date().toISOString();
  const put = (job: PatternJob, patch: Partial<PatternRule>) => {
    const cur = byJob.get(job);
    const next: PatternRule = { job, answer: '', status: 'confirmed', by: 'owner', ...cur, ...patch, updatedAt: now() };
    onChange([...list.filter((p) => p.job !== job), next]);
  };
  const decided = list.filter((p) => p.status === 'confirmed').length;
  return (
    <Section title="Patterns" sub="One answer per job, on every screen: the same kind of thing always opens, confirms and reports the same way. Noor proposes, you confirm, Jules designs with them, and Noor flags any screen that breaks one.">
      <p className="-mt-2 text-[12px] text-muted">
        {decided} of {PATTERN_JOBS.length} decided · {list.filter((p) => p.status === 'proposed').length} proposed
      </p>
      <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
        {PATTERN_JOBS.map((j) => {
          const p = byJob.get(j.id);
          return (
            <li key={j.id} className={`grid grid-cols-[220px_minmax(0,1fr)_auto] items-start gap-4 px-5 py-3.5 max-md:grid-cols-1 ${p?.status === 'rejected' ? 'opacity-60' : ''}`}>
              <span className="text-[13px] font-medium">{j.label}</span>
              {editing === j.id ? (
                <textarea
                  className="field min-h-[56px] py-2"
                  autoFocus
                  defaultValue={p?.answer ?? ''}
                  placeholder="e.g. Opens in a 480px right drawer over the list; Esc closes; the list stays scrollable."
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (v && v !== p?.answer) put(j.id, { answer: v, status: 'confirmed', by: 'owner' });
                    setEditing(null);
                  }}
                />
              ) : (
                <button className={`text-left text-[13px] leading-relaxed ${p?.answer ? '' : 'text-muted'}`} onClick={() => setEditing(j.id)} title="Edit">
                  {p?.answer || 'Not decided yet'}
                  {p?.example && <span className="mt-1 block text-[11.5px] text-muted">Done right on: {p.example.screen}</span>}
                </button>
              )}
              <span className="flex items-center gap-1">
                {p && (
                  <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] ${p.status === 'confirmed' ? 'bg-[#2b372d] text-[#c5d5bd]' : p.status === 'proposed' ? 'bg-accent/15 text-accent' : 'bg-hover text-muted'}`} title={`${p.by} · ${when(p.updatedAt)}`}>
                    {p.status}
                  </span>
                )}
                {p && p.status !== 'confirmed' && (
                  <button className="icon-btn" title="Confirm" aria-label={`Confirm: ${j.label}`} onClick={() => put(j.id, { status: 'confirmed' })}>
                    <Check size={14} />
                  </button>
                )}
                {p && p.status !== 'rejected' && (
                  <button className="icon-btn" title="Reject" aria-label={`Reject: ${j.label}`} onClick={() => put(j.id, { status: 'rejected' })}>
                    <X size={14} />
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
