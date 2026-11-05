/**
 * Meet the team: each specialist's speciality, what they always check, what they argue for in the
 * discussion, the stage they own and the laws they lean on (linked into Form's Guidelines).
 * Everything except name, role and stage is yours to edit; edits live in data/team.json and the
 * engine hands them, including the "way of thinking", to that specialist's agent on every run.
 */
import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Pencil, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import { SPECIALISTS, STAGES, type Specialist, type SpecialistId, type TeamProfile } from './types';
import { ARTICLES } from '../guidelines';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { Avatar } from './Avatar';
import { Modal, Spinner } from './ui';

type Effective = Specialist & { thinking?: string; custom: boolean };

/** Defaults from types.ts with your saved edits on top. */
export function merge(s: Specialist, p?: TeamProfile): Effective {
  if (!p) return { ...s, custom: false };
  return {
    ...s,
    bio: p.bio || s.bio,
    lens: p.lens || s.lens,
    skills: p.skills?.length ? p.skills : s.skills,
    checks: p.checks?.length ? p.checks : s.checks,
    drawsOn: p.drawsOn?.length ? p.drawsOn : s.drawsOn,
    thinking: p.thinking || undefined,
    custom: true,
  };
}

/** Every Guidelines section, for the "leans on" picker. */
const SECTIONS = ARTICLES.flatMap((a) => a.sections.map((s) => ({ ref: `${a.id}/${s.id}`, label: s.title, group: `${a.group} · ${a.title}` })));

export function TeamDialog({ onClose, start }: { onClose: () => void; start?: SpecialistId }) {
  const head = useId();
  const toast = useToast();
  const [on, setOn] = useState<SpecialistId>(start ?? 'maya');
  const [profiles, setProfiles] = useState<Record<string, TeamProfile> | null>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    api
      .team()
      .then(setProfiles)
      .catch(() => setProfiles({}));
  }, []);
  const base = SPECIALISTS.find((x) => x.id === on)!;
  const s = merge(base, profiles?.[on]);
  const stage = STAGES.find((x) => x.id === s.stage)!;
  const n = STAGES.indexOf(stage) + 1;
  const pick = (id: SpecialistId) => {
    if (editing && !confirm('Discard your unsaved changes?')) return;
    setEditing(false);
    setOn(id);
  };
  return createPortal(
    <Modal labelledBy={head} onClose={onClose} className="max-h-full w-full max-w-[960px] rounded-[20px]">
      <header className="flex shrink-0 items-start gap-4 border-b border-line px-7 py-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps">Meet the team</span>
          <h2 id={head} className="font-display text-[22px] font-medium tracking-[-0.02em]">
            Six specialists and an art director, one shared context.
          </h2>
        </div>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-[220px_minmax(0,1fr)] max-md:grid-cols-1">
        <nav aria-label="Specialists" className="flex flex-col gap-1 border-r border-line p-3 max-md:flex-row max-md:overflow-x-auto max-md:border-b max-md:border-r-0">
          {SPECIALISTS.map((x) => (
            <button key={x.id} onClick={() => pick(x.id)} aria-current={on === x.id} className={`flex shrink-0 items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${on === x.id ? 'bg-tab-active text-tab-active-text' : 'hover:bg-hover'}`}>
              <Avatar id={x.id} size={32} />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="flex items-center gap-1.5 text-[13px] font-medium">
                  {x.name}
                  {profiles?.[x.id] && <span className="size-1.5 rounded-full bg-accent" title="Customised by you" />}
                </span>
                <span className="text-[11.5px] text-muted">{x.role}</span>
              </span>
            </button>
          ))}
        </nav>
        {!profiles ? (
          <div className="flex items-center gap-3 p-7 text-[13px] text-muted">
            <Spinner /> Loading the team…
          </div>
        ) : editing ? (
          <Editor
            key={on}
            s={s}
            onCancel={() => setEditing(false)}
            onSaved={(p) => {
              setProfiles({ ...profiles, [on]: p });
              setEditing(false);
              toast(`${s.name}’s profile saved · used from the next run`);
            }}
            onReset={async () => {
              await api.resetTeam(on);
              const next = { ...profiles };
              delete next[on];
              setProfiles(next);
              setEditing(false);
              toast(`${s.name} is back to the default profile`);
            }}
          />
        ) : (
          <article className="flex min-h-0 flex-col gap-6 overflow-y-auto p-7">
            <div className="flex items-start gap-5">
              <Avatar id={s.id} size={96} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h3 className="flex items-center gap-2.5 font-display text-[24px] font-medium tracking-[-0.02em]">
                  {s.name}
                  {s.custom && <span className="rounded-md border border-accent/45 px-1.5 py-[3px] font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">Customised</span>}
                </h3>
                <span className="text-[13px] text-muted">
                  {s.role} · owns <span className="text-ink">0{n} {stage.name}</span>
                </span>
                <p className="max-w-[560px] text-[13.5px] leading-relaxed text-[#d3dad2]">{s.bio}</p>
              </div>
              <button className="btn shrink-0" onClick={() => setEditing(true)}>
                <Pencil size={14} /> Edit
              </button>
            </div>
            {s.thinking && (
              <section className="flex flex-col gap-2 rounded-xl border border-accent/35 bg-[#1a201b] p-4">
                <span className="label-caps !text-accent">Way of thinking · set by you</span>
                <p className="whitespace-pre-line text-[13px] leading-relaxed">{s.thinking}</p>
              </section>
            )}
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
            {!s.thinking && (
              <button className="flex items-center gap-3 self-start rounded-xl border border-dashed border-[#3d4747] px-4 py-3 text-left text-[12.5px] text-muted transition-colors hover:border-accent/50 hover:text-ink" onClick={() => setEditing(true)}>
                <Sparkles size={15} className="shrink-0 text-accent" />
                Give {s.name} a way of thinking: the principles, references and pushbacks you want from them on every project.
              </button>
            )}
          </article>
        )}
      </div>
    </Modal>,
    document.body,
  );
}

const THINKING_HINT: Record<SpecialistId, string> = {
  maya: 'e.g. Treat every verbal brief as incomplete. Always ask who signs off and what the deadline is. Never accept “users want” without a source.',
  kai: 'e.g. Check Indian fintech comparables (Groww, Zerodha, Paytm) before global ones. Prefer primary sources over press.',
  arjun: 'e.g. Count every screen a change touches. Push back on anything that adds a new navigation entry.',
  elena: 'e.g. Every destructive action needs undo, not a confirm dialog. Design the error state before the happy path.',
  jules: 'e.g. Start from Apple HIG and Material 3 before inventing. Flag any component that isn’t in the library.',
  arthur: 'e.g. Be blunt. Name the cheapest option that would still solve the problem, and always state what we are giving up.',
  noor: 'e.g. Start every project from a mood board of real products, never from our last version. Measure every gap. Reject anything that looks like a template, and say exactly what to change.',
};

function Editor({ s, onCancel, onSaved, onReset }: { s: Effective; onCancel: () => void; onSaved: (p: TeamProfile) => void; onReset: () => void }) {
  const toast = useToast();
  const ids = { bio: useId(), lens: useId(), thinking: useId(), skill: useId(), law: useId() };
  const [bio, setBio] = useState(s.bio);
  const [lens, setLens] = useState(s.lens);
  const [thinking, setThinking] = useState(s.thinking ?? '');
  const [skills, setSkills] = useState(s.skills);
  const [checks, setChecks] = useState(s.checks);
  const [draws, setDraws] = useState(s.drawsOn);
  const [skill, setSkill] = useState('');
  const [busy, setBusy] = useState(false);
  const addSkill = () => {
    const v = skill.trim();
    if (v && !skills.includes(v)) setSkills([...skills, v]);
    setSkill('');
  };
  const onSkillKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill();
    }
  };
  const save = async () => {
    setBusy(true);
    try {
      const p = await api.saveTeam(s.id, { bio: bio.trim(), lens: lens.trim(), thinking: thinking.trim(), skills, checks: checks.map((c) => c.trim()).filter(Boolean), drawsOn: draws });
      onSaved(p);
    } catch {
      toast('Couldn’t save the profile. Is the Form API running?');
      setBusy(false);
    }
  };
  const label = 'text-[12.5px] font-medium';
  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-7">
        <div className="flex items-center gap-4">
          <Avatar id={s.id} size={48} />
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold">Editing {s.name}</span>
            <span className="text-[12.5px] text-muted">{s.role} · name, role and stage stay fixed</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={ids.thinking} className={label}>
            Way of thinking <span className="font-normal text-muted">How {s.name} should reason. Their agent gets this on every run, with your authority.</span>
          </label>
          <textarea id={ids.thinking} className="field h-auto min-h-[120px] resize-y py-2.5 leading-relaxed" value={thinking} onChange={(e) => setThinking(e.target.value)} placeholder={THINKING_HINT[s.id]} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={ids.bio} className={label}>
            What they bring
          </label>
          <textarea id={ids.bio} className="field h-auto resize-y py-2.5 leading-relaxed" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={ids.lens} className={label}>
            In the discussion, argues for
          </label>
          <input id={ids.lens} className="field" value={lens} onChange={(e) => setLens(e.target.value)} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={ids.skill} className={label}>
            Specialities <span className="font-normal text-muted">Enter to add</span>
          </label>
          <ul className="flex flex-wrap gap-1.5">
            {skills.map((k) => (
              <li key={k} className="inline-flex items-center gap-1 rounded-md border border-line bg-surface py-1 pl-2.5 pr-1 text-[12.5px]">
                {k}
                <button className="grid size-5 place-items-center rounded text-muted hover:bg-hover hover:text-ink" onClick={() => setSkills(skills.filter((x) => x !== k))} aria-label={`Remove ${k}`}>
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input id={ids.skill} className="field max-w-[360px]" value={skill} onChange={(e) => setSkill(e.target.value)} onKeyDown={onSkillKey} placeholder="e.g. Fintech onboarding, KYC flows" />
            <button className="btn" onClick={addSkill} disabled={!skill.trim()}>
              <Plus size={14} /> Add
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className={label}>Always checks</span>
          <ol className="flex flex-col gap-2">
            {checks.map((c, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-4 font-mono text-[11px] text-muted">{i + 1}</span>
                <input className="field" value={c} onChange={(e) => setChecks(checks.map((x, k) => (k === i ? e.target.value : x)))} aria-label={`Check ${i + 1}`} />
                <button className="icon-btn" onClick={() => setChecks(checks.filter((_, k) => k !== i))} aria-label={`Remove check ${i + 1}`}>
                  <X size={14} />
                </button>
              </li>
            ))}
          </ol>
          <button className="btn self-start" onClick={() => setChecks([...checks, ''])} disabled={checks.length >= 12}>
            <Plus size={14} /> Add a check
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={ids.law} className={label}>
            Leans on <span className="font-normal text-muted">Laws and guidelines from Form’s Guidelines</span>
          </label>
          <ul className="flex flex-wrap gap-1.5">
            {draws.map((d) => (
              <li key={d.ref} className="inline-flex items-center gap-1 rounded-md border border-[#4b4070] bg-[#221e33] py-1 pl-2.5 pr-1 text-[12.5px] text-[#cfc3f7]">
                {d.label}
                <button className="grid size-5 place-items-center rounded hover:bg-white/10" onClick={() => setDraws(draws.filter((x) => x.ref !== d.ref))} aria-label={`Remove ${d.label}`}>
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
          <select
            id={ids.law}
            className="field max-w-[420px]"
            value=""
            onChange={(e) => {
              const x = SECTIONS.find((v) => v.ref === e.target.value);
              if (x && !draws.some((d) => d.ref === x.ref)) setDraws([...draws, { ref: x.ref, label: x.label }]);
            }}
          >
            <option value="">Add a law or guideline…</option>
            {[...new Set(SECTIONS.map((x) => x.group))].map((g) => (
              <optgroup key={g} label={g}>
                {SECTIONS.filter((x) => x.group === g).map((x) => (
                  <option key={x.ref} value={x.ref} disabled={draws.some((d) => d.ref === x.ref)}>
                    {x.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>
      <footer className="flex shrink-0 items-center gap-2 border-t border-line bg-panel px-7 py-4">
        {s.custom && (
          <button className="btn" onClick={onReset} disabled={busy}>
            <RotateCcw size={14} /> Reset to default
          </button>
        )}
        <span className="ml-auto text-[12px] text-muted">Applies from the next run; past work isn’t rewritten.</span>
        <button className="btn" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button className="btn btn-primary" onClick={save} disabled={busy || !bio.trim() || !lens.trim() || skills.length === 0}>
          {busy && <Spinner size={14} />} Save profile
        </button>
      </footer>
    </div>
  );
}
