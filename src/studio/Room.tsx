import { useEffect, useRef, useState } from 'react';
import { Armchair, Footprints, GraduationCap, MessagesSquare, Pause, Play, TrendingUp, UsersRound } from 'lucide-react';
import { SPECIALISTS, STAGES, type Project, type StageId } from './types';
import { Avatar } from './Avatar';
import { TeamDialog } from './Team';
import { TrendTalksDialog, useTrendTalks } from './TrendTalks';
import { LessonsDialog, useLessons } from './LessonsDialog';

/** The public room module (public/forma/room.js); loaded at runtime, so typed here by hand. */
interface RoomApi {
  setActivity(i: number, label: string, busy?: boolean): void;
  setBubble(i: number, text: string | null): void;
  setMeeting(on: boolean): void;
  walk(): void;
  backToWork(): void;
  readonly meeting: boolean;
  readonly assembled: boolean;
  readonly status: string;
  onChange(fn: () => void): () => void;
  setPaused(p: boolean): void;
  readonly paused: boolean;
  setScene(id: string): Promise<void>;
  dispose(): void;
}
interface RoomModule {
  createRoom(el: HTMLElement, o: { names: string[]; roles: string[]; sceneId: string | null; monitorLabels: string[]; onAgent: (i: number) => void; onMonitor: (stage: number) => void }): RoomApi;
  studioScenes: { id: string; name: string }[];
}

/** a bubble is a nudge, not the question itself: the full text lives in the stage */
const short = (t: string) => (t.length <= 90 ? t : t.slice(0, t.lastIndexOf(' ', 88)).replace(/[,;:]$/, '') + '…');

const SCENE_KEY = 'studio:scene';
const stageName = (s: StageId) => STAGES.find((x) => x.id === s)!.name;

/** What each specialist is really doing, from the project file. */
function stateFor(p: Project, i: number): { label: string; busy: boolean; bubble: string | null } {
  const sp = SPECIALISTS[i];
  const st = p.stages[sp.stage];
  const queued = p.requests.some((r) => (r.kind === 'draft_brief' || r.kind === 'questions' || r.kind === 'critique' ? 'brief' : r.kind === 'define' ? 'define' : r.kind === 'directions' ? 'explore' : r.kind === 'design_map' ? 'design' : 'deliver') === sp.stage);
  const open = p.questions.filter((q) => q.status === 'open' && q.askedBy === sp.id);
  const d = p.discussion;
  if (d.status === 'awaiting_you' && sp.id === 'arthur') return { label: 'Waiting for you', busy: true, bubble: `Round ${d.rounds.length} is done — add anything before round ${d.rounds.length + 1}` };
  if (open.length) return { label: `${open.length} question${open.length > 1 ? 's' : ''} for the PM`, busy: true, bubble: open[0].text };
  if (queued) return { label: `Queued: ${stageName(sp.stage)}`, busy: true, bubble: null };
  if (d.status === 'concluded' && sp.id === 'arthur' && d.conclusion && !p.chosen) return { label: 'Discussion concluded', busy: true, bubble: `We recommend ${d.conclusion.recommendation} — the decision is yours` };
  const label =
    st.status === 'approved' ? `${stageName(sp.stage)} approved`
    : st.status === 'stale' ? `${stageName(sp.stage)} needs re-running`
    : st.status === 'needs_review' ? `Draft ready for review`
    : st.status === 'needs_input' ? 'Waiting on answers'
    : st.status === 'working' ? `Working on ${stageName(sp.stage)}`
    : `Waiting for ${stageName(STAGES[Math.max(0, STAGES.findIndex((x) => x.id === sp.stage) - 1)].id)}`;
  return { label, busy: st.status === 'working' || st.status === 'stale', bubble: null };
}

/**
 * Forma's 3D studio: the seven specialists at their desks (Noor at the round table), gathering at the table while the team
 * discusses. Their labels and bubbles mirror the project; movement is feedback, never the only
 * way to reach the work (the same actions exist as buttons below).
 */
export function Room({ p, onOpen }: { p: Project; onOpen: (s: StageId, tab?: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const room = useRef<RoomApi | null>(null);
  const open = useRef(onOpen);
  open.current = onOpen;
  const [scenes, setScenes] = useState<{ id: string; name: string }[]>([]);
  const [scene, setScene] = useState<string>(() => {
    try {
      return localStorage.getItem(SCENE_KEY) ?? 'sunlit';
    } catch {
      return 'sunlit';
    }
  });
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  // a meeting you call yourself; the project's own discussion state can also call one
  const [called, setCalled] = useState(false);
  const [assembled, setAssembled] = useState(false);
  const [status, setStatus] = useState('Opening the studio…');
  // one speech bubble at a time, rotating, so the room never turns into a wall of text
  const [turn, setTurn] = useState(0);
  const [team, setTeam] = useState(false);
  const [trends, setTrends] = useState(false);
  const [talks] = useTrendTalks();
  const [lessonsOpen, setLessonsOpen] = useState(false);
  const lessons = useLessons();
  const latestTalk = talks?.talks.length ? [...talks.talks].sort((a, b) => b.date.localeCompare(a.date))[0] : null;
  useEffect(() => {
    const t = setInterval(() => setTurn((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    // a runtime URL: the room is a plain ES module served from public/, outside Vite's graph
    const url = new URL('/forma/room.js', window.location.origin).href;
    import(/* @vite-ignore */ url)
      .then((m: RoomModule) => {
        if (!alive || !host.current) return;
        room.current = m.createRoom(host.current, {
          names: SPECIALISTS.map((s) => s.name),
          roles: SPECIALISTS.map((s) => s.role),
          sceneId: scene,
          monitorLabels: ['Brief', 'Define', 'Explore'],
          onAgent: (i) => open.current(SPECIALISTS[i].stage),
          onMonitor: (stage) => open.current(STAGES[stage].id),
        });
        setScenes(m.studioScenes);
        setPaused(room.current.paused);
        room.current.onChange(() => {
          setAssembled(!!room.current?.assembled);
          setStatus(room.current?.status ?? '');
        });
        setStatus(room.current.status);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      room.current?.dispose();
      room.current = null;
    };
    // the room is created once; scene and state changes go through its API
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const discussingNow = p.discussion.status === 'requested' || p.discussion.status === 'running' || p.discussion.status === 'awaiting_you';
  // on a break (a walk, or a gathering you called with no project discussion running) they talk
  // about the latest trend talk instead of the project: their skill development, not the work
  const onBreak = !!latestTalk && !discussingNow && ((called && assembled) || status.startsWith('Stretching'));

  // mirror the project into the room whenever it changes (engine output arrives on focus)
  const sig = JSON.stringify([p.stages, p.requests.map((r) => r.kind), p.questions.map((q) => q.status), p.discussion.status, p.discussion.rounds.length, p.chosen]);
  useEffect(() => {
    const r = room.current;
    if (!r) return;
    const states = SPECIALISTS.map((_, i) => stateFor(p, i));
    const speakers = states.map((s, i) => (s.bubble ? i : -1)).filter((i) => i >= 0);
    const speaker = speakers.length ? speakers[turn % speakers.length] : -1;
    const voice = onBreak && latestTalk!.voices.length ? latestTalk!.voices[turn % latestTalk!.voices.length] : null;
    states.forEach((s, i) => {
      r.setActivity(i, s.label, s.busy);
      if (voice) r.setBubble(i, SPECIALISTS[i].id === voice.who ? short(voice.said) : null);
      else r.setBubble(i, i === speaker && s.bubble ? short(s.bubble) : null);
    });
    // only steer the team when the project's own state calls for a meeting, or you called one;
    // otherwise leave them where you sent them (a walk shouldn't be cut short every five seconds)
    const discussing = p.discussion.status === 'requested' || p.discussion.status === 'running' || p.discussion.status === 'awaiting_you';
    if (discussing || called) r.setMeeting(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, scenes, turn, called, onBreak, latestTalk?.id]);

  // the project's discussion ending sends the team back, unless you're holding a meeting
  const wasDiscussing = useRef(discussingNow);
  useEffect(() => {
    if (wasDiscussing.current && !discussingNow && !called) room.current?.setMeeting(false);
    wasDiscussing.current = discussingNow;
  }, [discussingNow, called]);

  const meeting = discussingNow || called;
  // Forma's own layout: scene controls live on a frosted bar over the scene, team actions below it
  const glass = 'inline-flex h-7 items-center gap-1.5 rounded-md border border-[#dfe6d5] bg-[#fffef9] px-2.5 text-[12px] font-medium text-[#3c4f3a] transition-colors hover:bg-[#eef3e6] disabled:cursor-not-allowed disabled:opacity-45';
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="relative">
        {failed ? (
          <p className="p-6 text-[13px] text-muted">The studio room could not load. The work is all reachable from the stages below.</p>
        ) : (
          <div ref={host} />
        )}
        {scenes.length > 0 && (
          <label className="absolute right-3.5 top-3.5 z-10 flex items-center gap-2 rounded-full border border-white/60 bg-[#fdfbf3e0] py-1 pl-3 pr-1.5 shadow-sm backdrop-blur">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-[#8c977d]">SCENE</span>
            <select
              className="cursor-pointer bg-transparent pr-1 text-[12.5px] font-semibold text-[#47633c] outline-none"
              aria-label="Studio scene"
              value={scene}
              onChange={(e) => {
                setScene(e.target.value);
                room.current?.setScene(e.target.value);
                try {
                  localStorage.setItem(SCENE_KEY, e.target.value);
                } catch {
                  /* private window */
                }
              }}
            >
              {scenes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {!failed && (
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center gap-1.5 rounded-lg border border-white/60 bg-[#fdfcf2e6] py-1 pl-3 pr-1 shadow-sm backdrop-blur">
            <span className="mr-auto truncate text-[12px] text-[#6d8061]" aria-live="polite">
              {status}
            </span>
            <button
              className={glass}
              aria-label={paused ? 'Resume movement' : 'Pause movement'}
              onClick={() => {
                room.current?.setPaused(!paused);
                setPaused(!paused);
              }}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? 'Resume' : 'Pause'}
            </button>
            <button className={glass} disabled={meeting} onClick={() => room.current?.walk()}>
              <Footprints size={13} /> Take a walk
            </button>
            <button className={glass} disabled={meeting} onClick={() => room.current?.backToWork()}>
              <Armchair size={13} /> Back to work
            </button>
          </div>
        )}
      </div>
      <footer className="flex flex-wrap items-center gap-4 px-5 py-4">
        <span className="flex -space-x-2">
          {SPECIALISTS.map((s) => (
            <button key={s.id} className="rounded-full ring-2 ring-[var(--color-panel,#171c1c)]" title={`${s.name} · ${s.role}`} aria-label={`Open ${s.name}'s work`} onClick={() => onOpen(s.stage)}>
              <Avatar id={s.id} size={32} />
            </button>
          ))}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="flex items-center gap-2 text-[14px] font-semibold">
            Seven perspectives. One shared context.
            <button className="text-[12.5px] font-medium text-accent hover:underline" onClick={() => setTeam(true)}>
              Meet the team
            </button>
            <button className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent hover:underline" onClick={() => setTrends(true)}>
              <TrendingUp size={13} /> Trend talks
            </button>
            <button className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent hover:underline" onClick={() => setLessonsOpen(true)}>
              <GraduationCap size={13} /> Lessons{lessons?.length ? ` · ${lessons.length}` : ''}
            </button>
          </span>
          <span className="text-[12.5px] text-muted">
            {onBreak ? `On their break, talking about: ${latestTalk!.topic}` : meeting ? 'The team is at the review table.' : 'Click a teammate or a desk monitor to open their work.'}
          </span>
        </span>
        <span className="ml-auto flex items-center gap-2">
          {meeting && assembled && (
            <button className="btn h-10 px-4 text-[13.5px]" onClick={() => onOpen('deliver', 'discussion')}>
              <MessagesSquare size={15} /> Open discussion ↗
            </button>
          )}
          {meeting ? (
            <button
              className="btn btn-primary h-10 px-4 text-[13.5px]"
              disabled={discussingNow}
              title={discussingNow ? 'The team is mid-discussion; they return to their desks when it concludes' : undefined}
              onClick={() => {
                setCalled(false);
                room.current?.backToWork();
              }}
            >
              <Armchair size={15} /> Back to desks
            </button>
          ) : (
            <button className="btn btn-primary h-10 px-4 text-[13.5px]" onClick={() => setCalled(true)}>
              <UsersRound size={15} /> Gather the team
            </button>
          )}
        </span>
      </footer>
      {team && <TeamDialog onClose={() => setTeam(false)} />}
      {trends && <TrendTalksDialog onClose={() => setTrends(false)} />}
      {lessonsOpen && <LessonsDialog onClose={() => setLessonsOpen(false)} />}
    </section>
  );
}
