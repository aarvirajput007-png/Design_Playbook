/** Studio landing: every project as a card, and the short form that starts one. */
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, BookOpen, Check, ImagePlus, MessagesSquare, MoreHorizontal, Pencil, Trash2, FileText, Link2, Mic, Plus, X } from 'lucide-react';
import { KITS } from '../styles/kits';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { PageStatContext } from '../layout/AppShell';
import { SPECIALISTS, STAGE_IDS, type InputKind, type Project, type RequestType, type SpecialistId } from './types';
import { activeStage, approvedCount, fmtDate, INPUT_KINDS, inputKindLabel, needsYou, newProject, ownerNames, REQUEST_TYPES, requestTypeLabel, stageMeta } from './helpers';
import { useProjects } from './store';
import { Avatar } from './Avatar';
import { TeamDialog } from './Team';
import { FieldLabel, Modal, Spinner, StatusDot } from './ui';

export const kitName = (id?: string) => KITS.find((k) => k.id === id)?.name;

export function ProjectList({ onOpen, onStory, onDiscussion }: { onOpen: (id: string) => void; onStory: (id: string) => void; onDiscussion: (id: string) => void }) {
  const { projects, error, reload } = useProjects();
  const [creating, setCreating] = useState(false);
  const setStat = useContext(PageStatContext);
  useEffect(() => {
    setStat(projects?.length ? { value: String(projects.length), label: projects.length === 1 ? 'project in the studio' : 'projects in the studio' } : null);
    return () => setStat(null);
  }, [projects?.length, setStat]);

  return (
    <div className="flex flex-col gap-6 px-8 pb-12 max-lg:px-6">
      <div className="flex items-center justify-between gap-4">
        <TeamStrip />
        <button className="btn btn-primary h-9 px-4" onClick={() => setCreating(true)}>
          <Plus size={16} /> New project
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#6b2b2b] bg-[#2c1a1a] px-5 py-4 text-[13px] text-[#f2b3b3]">
          Couldn’t reach the Form API. On Vercel, projects ship as a read-only snapshot from the last deploy; run <code className="font-mono">npm run dev</code> locally to edit them.{' '}
          <button className="underline underline-offset-2" onClick={reload}>
            Try again
          </button>
        </div>
      )}
      {!projects && !error && (
        <div className="flex items-center gap-3 py-10 text-[13px] text-muted">
          <Spinner /> Loading projects…
        </div>
      )}
      {projects && projects.length === 0 && <EmptyStudio onNew={() => setCreating(true)} />}
      {projects && projects.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-4">
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} onStory={() => onStory(p.id)} onDiscussion={() => onDiscussion(p.id)} onChanged={reload} />
          ))}
        </div>
      )}
      {creating && (
        <NewProjectDialog
          onClose={() => setCreating(false)}
          onCreated={(id) => {
            setCreating(false);
            onOpen(id);
          }}
        />
      )}
    </div>
  );
}

function TeamStrip() {
  const [open, setOpen] = useState<SpecialistId | null>(null);
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {SPECIALISTS.map((s) => (
          <button key={s.id} className="rounded-full transition-transform hover:z-10 hover:-translate-y-0.5" onClick={() => setOpen(s.id)} aria-label={`${s.name}, ${s.role}: see their specialities`} title={`${s.name} · ${s.role}`}>
            <Avatar id={s.id} size={32} ring />
          </button>
        ))}
      </div>
      <span className="text-[13px] text-muted">
        Maya, Kai, Arjun, Elena, Jules and Arthur — <span className="text-ink">you make every decision.</span>
      </span>
      <button className="btn h-8 text-[12.5px]" onClick={() => setOpen('maya')}>
        Meet the team
      </button>
      {open && <TeamDialog start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** ⋯ on a project card: rename or delete without opening the project */
function CardMenu({ p, onChanged }: { p: Project; onChanged: () => void }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<'rename' | 'delete' | null>(null);
  const [title, setTitle] = useState(p.title);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tid = useId();
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', off);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', off);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  const rename = async () => {
    const t = title.trim();
    if (!t || t === p.title) return setDialog(null);
    setBusy(true);
    try {
      // the server refuses the write if the project changed since this list loaded
      await api.saveProject({ ...p, title: t, updatedAt: new Date().toISOString() }, p.updatedAt);
      toast(`Renamed to ${t}`);
      setDialog(null);
      onChanged();
    } catch {
      toast('Couldn’t rename: the project changed elsewhere. Reload and try again.');
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await api.deleteProject(p.id);
      toast(`Deleted ${p.title}`);
      setDialog(null);
      onChanged();
    } catch {
      toast('Couldn’t delete the project.');
    } finally {
      setBusy(false);
    }
  };
  const item = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-hover';
  return (
    <div ref={box} className="relative ml-auto">
      <button className="icon-btn" aria-label={`More actions for ${p.title}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div role="menu" className="absolute bottom-full right-0 z-20 mb-1.5 w-40 rounded-lg border border-line bg-canvas p-1 shadow-xl">
          <button role="menuitem" className={item} onClick={() => (setOpen(false), setTitle(p.title), setDialog('rename'))}>
            <Pencil size={14} className="text-muted" /> Rename
          </button>
          <button role="menuitem" className={`${item} text-[#f28b8b]`} onClick={() => (setOpen(false), setDialog('delete'))}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
      {/* dialogs render on <body> so the next card's footer can't paint over them */}
      {dialog === 'rename' &&
        createPortal(
          <Modal labelledBy={tid} onClose={() => setDialog(null)} className="w-[420px] rounded-2xl">
            <form className="flex flex-col gap-4 p-6" onSubmit={(e) => (e.preventDefault(), rename())}>
              <h2 id={tid} className="text-[16px] font-semibold">
                Rename project
              </h2>
              <input data-autofocus className="field" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Project name" />
              <div className="flex justify-end gap-2">
                <button type="button" className="btn" onClick={() => setDialog(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary disabled:opacity-50" disabled={busy || !title.trim()}>
                  Save
                </button>
              </div>
            </form>
          </Modal>,
          document.body,
        )}
      {dialog === 'delete' &&
        createPortal(
          <Modal labelledBy={tid} onClose={() => setDialog(null)} className="w-[420px] rounded-2xl">
            <div className="flex flex-col gap-4 p-6">
              <h2 id={tid} className="text-[16px] font-semibold">
                Delete “{p.title}”?
              </h2>
              <p className="text-[13px] leading-relaxed text-muted">The brief, research, directions and the whole discussion are removed from data/projects/. This can’t be undone here.</p>
              <div className="flex justify-end gap-2">
                <button className="btn" data-autofocus onClick={() => setDialog(null)}>
                  Cancel
                </button>
                <button className="btn border-[#6b2b2b] text-[#f28b8b] hover:bg-[#2c1a1a] disabled:opacity-50" disabled={busy} onClick={remove}>
                  Delete project
                </button>
              </div>
            </div>
          </Modal>,
          document.body,
        )}
    </div>
  );
}

const cardBtn ='inline-flex h-8 shrink-0 items-center whitespace-nowrap gap-2 rounded-lg border border-line bg-canvas px-3 text-[12.5px] font-medium text-ink transition-colors hover:border-accent/50 hover:text-accent';

function ProjectCard({ p, onStory, onDiscussion, onChanged }: { p: Project; onStory: () => void; onDiscussion: () => void; onChanged: () => void }) {
  const active = activeStage(p);
  const done = approvedCount(p);
  const you = needsYou(p);
  const brand = kitName(p.brand);
  return (
    <div className="relative flex min-h-[208px] flex-col gap-4 rounded-2xl border border-line bg-surface p-5 text-left">

      <div className="flex h-6 items-center gap-2">
        <span className="rounded-[6px] border border-accent/45 px-2 py-[4px] text-[10px] font-semibold uppercase leading-none tracking-[0.13em] text-accent">{requestTypeLabel(p.requestType)}</span>
        {p.sample && <span className="text-[11.5px] text-muted">Sample</span>}
        {you && (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#5c4a22] bg-[#2a2416] px-2 py-[3px] text-[11px] font-medium text-[#f1c45c]">
            <span className="size-1.5 rounded-full bg-[#f1c45c]" /> Needs your input
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[20px] font-medium leading-snug tracking-[-0.02em] text-ink">{p.title}</h3>
        <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted">
          {p.inputKind === 'prd' ? <FileText size={13} /> : <Mic size={13} />}
          {inputKindLabel(p.inputKind)}
          {brand && <span>· {brand}</span>}
          <span>· Updated {fmtDate(p.updatedAt)}</span>
        </p>
      </div>
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex gap-1" aria-label={`${done} of 5 stages approved`}>
          {STAGE_IDS.map((s) => {
            const st = p.stages[s].status;
            const bg = st === 'approved' ? 'bg-accent' : st === 'stale' ? 'bg-[#f5a656]' : st === 'failed' ? 'bg-[#f28b8b]' : s === active ? 'bg-[#5d6a5a]' : 'bg-[#2c3334]';
            return <span key={s} className={`h-1.5 flex-1 rounded-full ${bg}`} title={`${stageMeta(s).name}: ${st.replace('_', ' ')}`} />;
          })}
        </div>
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="flex items-center gap-2 text-muted">
            <StatusDot status={p.stages[active].status} />
            <span className="text-ink">{stageMeta(active).name}</span> · {ownerNames(active)}
          </span>
          <span className="tabular-nums text-muted">
            <span className="text-ink">{done}</span> / 5 approved
          </span>
        </div>
        <div className="relative z-10 flex items-center gap-2 border-t border-line pt-3">
          <button onClick={onStory} className={cardBtn} title="The case study: who did what, why, and where it ended">
            <BookOpen size={14} /> Storyboard
          </button>
          <button onClick={onDiscussion} className={cardBtn} title="The team’s room: the six specialists, the stages and the discussion">
            <MessagesSquare size={14} /> Discussion room
          </button>
          <CardMenu p={p} onChanged={onChanged} />
        </div>
      </div>
    </div>
  );
}

function EmptyStudio({ onNew }: { onNew: () => void }) {
  return (
    <div className="grid gap-8 rounded-2xl border border-line bg-surface p-8 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col items-start gap-4">
        <span className="label-caps">No projects yet</span>
        <h2 className="font-display text-[28px] font-medium leading-tight tracking-[-0.03em]">Bring the requirement. The team does the legwork.</h2>
        <p className="max-w-[440px] text-[13.5px] leading-relaxed text-muted">
          Paste a PRD or write down what was said in the meeting. Maya drafts the brief and asks what’s missing; the others define, explore two directions and argue them out. Nothing moves forward until you approve it.
        </p>
        <button className="btn btn-primary mt-2 h-9 px-4" onClick={onNew}>
          <Plus size={16} /> New project
        </button>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line">
        {STAGE_IDS.map((s, i) => {
          const m = stageMeta(s);
          return (
            <li key={s} className="flex items-center gap-4 bg-canvas px-4 py-3">
              <span className="w-6 font-mono text-[11px] text-muted">0{i + 1}</span>
              <span className="w-16 text-[13px] font-medium">{m.name}</span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted">{m.output}</span>
              <span className="flex -space-x-1.5">
                {m.owners.map((o) => (
                  <Avatar key={o} id={o} size={24} ring />
                ))}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function NewProjectDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const toast = useToast();
  const ids = { title: useId(), request: useId(), brand: useId(), url: useId(), note: useId(), head: useId(), shot: useId() };
  const [title, setTitle] = useState('');
  const [type, setType] = useState<RequestType>('module');
  const [kind, setKind] = useState<InputKind>('prd');
  const [request, setRequest] = useState('');
  const [brand, setBrand] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [shot, setShot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const critique = type === 'critique';
  const missing = [!title.trim() && 'a title', critique ? !shot && !url.trim() && 'a screenshot or a link' : !request.trim() && 'the requirement'].filter(Boolean) as string[];

  const create = async () => {
    setTried(true);
    if (missing.length) return;
    setBusy(true);
    try {
      const ask = request.trim() || (critique ? 'Critique this design: what works, what doesn’t and why, and propose a better version.' : '');
      const p = newProject({ title, requestType: type, inputKind: kind, request: ask, brand, existingScreen: { url: url.trim() || undefined, note: note.trim() || undefined, image: critique ? shot ?? undefined : undefined } });
      await api.saveProject(p);
      toast(critique ? 'Project created · the team’s critique is queued' : 'Project created · Maya’s brief draft is queued');
      onCreated(p.id);
    } catch {
      toast('Couldn’t create the project — is the Form API running?');
      setBusy(false);
    }
  };

  return (
    <Modal labelledBy={ids.head} onClose={onClose} className="max-h-full w-full max-w-[780px] rounded-[20px]">
      <header className="flex shrink-0 items-start gap-4 border-b border-line px-7 py-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps">New project</span>
          <h2 id={ids.head} className="font-display text-[22px] font-medium tracking-[-0.02em]">
            What are we designing?
          </h2>
        </div>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-7 py-6">
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor={ids.title}>Title</FieldLabel>
          <input id={ids.title} data-autofocus className="field h-10 text-[14px]" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Price alerts on the stock page" aria-invalid={tried && !title.trim()} />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[12.5px] font-medium">What kind of request is it?</legend>
          <div className="grid grid-cols-2 gap-2.5 max-md:grid-cols-1">
            {REQUEST_TYPES.map((r) => (
              <label key={r.id} className={`relative flex cursor-pointer flex-col gap-1.5 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${type === r.id ? 'border-accent/60 bg-accent/[0.07]' : 'border-line bg-surface hover:bg-hover'}`}>
                <input type="radio" name="rtype" className="sr-only" checked={type === r.id} onChange={() => setType(r.id)} />
                <span className="flex items-center gap-2 pr-5 text-[13.5px] font-medium leading-snug">{r.label}</span>
                <span className="text-[12px] leading-relaxed text-muted">{r.hint}</span>
                {r.tag && <span className="absolute right-3 top-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{r.tag}</span>}
                {type === r.id && !r.tag && <Check size={14} className="absolute right-3 top-3.5 text-accent" aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>

        {critique && <ShotPicker id={ids.shot} shot={shot} setShot={setShot} url={url} setUrl={setUrl} urlId={ids.url} />}

        {type === 'addon' && (
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-panel p-4 max-md:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor={ids.url} hint="Optional">
                Existing screen link
              </FieldLabel>
              <div className="relative">
                <Link2 size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
                <input id={ids.url} className="field pl-8" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" inputMode="url" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor={ids.note} hint="Optional">
                About that screen
              </FieldLabel>
              <input id={ids.note} className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Where it lives, who uses it today" />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor={ids.request} hint={critique ? 'Optional' : undefined}>
              {critique ? 'What should the team focus on?' : 'The requirement'}
            </FieldLabel>
            <div className="seg-group h-8" role="radiogroup" aria-label="Where it came from">
              {INPUT_KINDS.map((k) => (
                <button key={k.id} role="radio" aria-checked={kind === k.id} data-active={kind === k.id} className="seg !h-[26px]" onClick={() => setKind(k.id)} title={k.hint}>
                  {k.id === 'prd' ? <FileText size={13} /> : <Mic size={13} />}
                  {k.label}
                </button>
              ))}
            </div>
          </div>
          <textarea
            id={ids.request}
            className={`field h-auto ${critique ? 'min-h-[110px]' : 'min-h-[200px]'} resize-y py-3 text-[13.5px] leading-relaxed`}
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder={critique ? 'e.g. The checkout drops off at this step. Who is it for, what must stay, any constraints' : kind === 'prd' ? 'Paste the PRD, or write down what was said' : 'Write down what was said — who asked, what they want, any constraints they mentioned'}
            aria-invalid={tried && !critique && !request.trim()}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor={ids.brand} hint="Optional — constrains the team to its tokens">
            Brand kit
          </FieldLabel>
          <select id={ids.brand} className="field max-w-[320px]" value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="">No brand kit</option>
            {KITS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name} — {k.industry}
              </option>
            ))}
          </select>
        </div>
      </div>

      <footer className="flex shrink-0 items-center gap-3 border-t border-line bg-panel px-7 py-4">
        <span className={`text-[12.5px] ${tried && missing.length ? 'text-[#f1c45c]' : 'text-muted'}`}>
          {tried && missing.length ? `Add ${missing.join(' and ')} to start.` : critique ? 'The team reads the design, critiques it, then proposes a better version.' : 'Maya drafts the brief and her questions next.'}
        </span>
        <button className="btn ml-auto h-9" onClick={onClose}>
          Cancel
        </button>
        <button className="btn btn-primary h-9 px-4" onClick={create} disabled={busy} aria-disabled={busy}>
          {busy ? <Spinner size={14} /> : null} Create project <ArrowRight size={15} />
        </button>
      </footer>
    </Modal>
  );
}

/** Screenshot (paste, drop or choose) and/or a link to the design being critiqued. */
function ShotPicker({ id, shot, setShot, url, setUrl, urlId }: { id: string; shot: string | null; setShot: (s: string | null) => void; url: string; setUrl: (s: string) => void; urlId: string }) {
  const toast = useToast();
  const [over, setOver] = useState(false);
  const read = (f?: File | null) => {
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) return toast('Use a PNG, JPG or WebP screenshot.');
    if (f.size > 8 * 1024 * 1024) return toast('That image is over 8 MB. Try a smaller screenshot.');
    const r = new FileReader();
    r.onload = () => setShot(String(r.result));
    r.readAsDataURL(f);
  };
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
      <span className="text-[12.5px] font-medium">The design to critique</span>
      {shot ? (
        <div className="relative overflow-hidden rounded-lg border border-line">
          <img src={shot} alt="The screenshot you added" className="max-h-[260px] w-full object-contain bg-canvas" />
          <button type="button" className="icon-btn absolute right-2 top-2 bg-canvas/90" onClick={() => setShot(null)} aria-label="Remove screenshot">
            <X size={15} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          tabIndex={0}
          onPaste={(e) => read([...e.clipboardData.files][0])}
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => (e.preventDefault(), setOver(false), read(e.dataTransfer.files[0]))}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-7 text-center outline-none transition-colors focus-visible:border-accent ${over ? 'border-accent bg-accent/[0.06]' : 'border-[#3d4747] hover:bg-hover'}`}
        >
          <ImagePlus size={20} className="text-muted" />
          <span className="text-[13px]">Drop a screenshot, paste it (click here, then ⌘V), or choose a file</span>
          <span className="text-[11.5px] text-muted">PNG, JPG or WebP · up to 8 MB</span>
          <input id={id} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
        </label>
      )}
      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor={urlId} hint={shot ? 'Optional' : 'Or instead of a screenshot'}>
          Link to the live page
        </FieldLabel>
        <div className="relative">
          <Link2 size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <input id={urlId} className="field pl-8" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" inputMode="url" />
        </div>
      </div>
    </div>
  );
}
