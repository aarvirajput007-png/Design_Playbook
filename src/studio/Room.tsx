import { useEffect, useRef, useState } from 'react';
import { Armchair, Footprints, MessagesSquare, Pause, Play, UsersRound } from 'lucide-react';
import { SPECIALISTS, STAGES, type Project, type StageId } from './types';

/** The public room module (public/forma/room.js); loaded at runtime, so typed here by hand. */
interface RoomApi {
  setActivity(i: number, label: string, busy?: boolean): void;
  setBubble(i: number, text: string | null): void;
  setMeeting(on: boolean): void;
  walk(): void;
  backToWork(): void;
  readonly meeting: boolean;
  readonly assembled: boolean;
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

const SCENE_KEY = 'studio:scene';
const stageName = (s: StageId) => STAGES.find((x) => x.id === s)!.name;

/** What each specialist is really doing, from the project file. */
function stateFor(p: Project, i: number): { label: string; busy: boolean; bubble: string | null } {
  const sp = SPECIALISTS[i];
  const st = p.stages[sp.stage];
  const queued = p.requests.some((r) => (r.kind === 'draft_brief' || r.kind === 'questions' ? 'brief' : r.kind === 'define' ? 'define' : r.kind === 'directions' ? 'explore' : r.kind === 'design_map' ? 'design' : 'deliver') === sp.stage);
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
 * Forma's 3D studio: the six specialists at their desks, gathering at the table while the team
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
  // one speech bubble at a time, rotating, so the room never turns into a wall of text
  const [turn, setTurn] = useState(0);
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
        room.current.onChange(() => setAssembled(!!room.current?.assembled));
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

  // mirror the project into the room whenever it changes (engine output arrives on focus)
  const sig = JSON.stringify([p.stages, p.requests.map((r) => r.kind), p.questions.map((q) => q.status), p.discussion.status, p.discussion.rounds.length, p.chosen]);
  useEffect(() => {
    const r = room.current;
    if (!r) return;
    const states = SPECIALISTS.map((_, i) => stateFor(p, i));
    const speakers = states.map((s, i) => (s.bubble ? i : -1)).filter((i) => i >= 0);
    const speaker = speakers.length ? speakers[turn % speakers.length] : -1;
    states.forEach((s, i) => {
      r.setActivity(i, s.label, s.busy);
      r.setBubble(i, i === speaker ? s.bubble : null);
    });
    // only steer the team when the project's own state calls for a meeting, or you called one;
    // otherwise leave them where you sent them (a walk shouldn't be cut short every five seconds)
    const discussing = p.discussion.status === 'requested' || p.discussion.status === 'running' || p.discussion.status === 'awaiting_you';
    if (discussing || called) r.setMeeting(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, scenes, turn, called]);

  // the project's discussion ending sends the team back, unless you're holding a meeting
  const discussingNow = p.discussion.status === 'requested' || p.discussion.status === 'running' || p.discussion.status === 'awaiting_you';
  const wasDiscussing = useRef(discussingNow);
  useEffect(() => {
    if (wasDiscussing.current && !discussingNow && !called) room.current?.setMeeting(false);
    wasDiscussing.current = discussingNow;
  }, [discussingNow, called]);

  const meeting = discussingNow || called;
  const control = 'btn h-8 px-2.5 text-[12.5px]';
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex items-center gap-3 border-b border-line px-5 py-3">
        <span className={`size-2 rounded-full ${meeting ? 'bg-[#f5b94a]' : 'bg-accent'}`} />
        <span className="text-[13.5px] font-medium">The studio</span>
        <span className="text-[12.5px] text-muted">{meeting ? 'The team is at the review table' : 'Six specialists at their desks — click anyone to open their work'}</span>
        <div className="ml-auto flex items-center gap-2">
          {scenes.length > 0 && (
            <select
              className="field h-8 py-0 text-[12.5px]"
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
          )}
          {meeting ? (
            <button
              className={control}
              disabled={discussingNow}
              title={discussingNow ? 'The team is mid-discussion; they return to their desks when it concludes' : undefined}
              onClick={() => {
                setCalled(false);
                room.current?.backToWork();
              }}
            >
              <Armchair size={13} /> Back to desks
            </button>
          ) : (
            <button className={control} onClick={() => setCalled(true)}>
              <UsersRound size={13} /> Gather the team
            </button>
          )}
          <button
            className={control}
            disabled={meeting}
            onClick={() => room.current?.walk()}
          >
            <Footprints size={13} /> Take a walk
          </button>
          <button
            className={control}
            disabled={meeting}
            onClick={() => room.current?.backToWork()}
          >
            Back to work
          </button>
          <button
            className="btn h-8 px-2.5 text-[12.5px]"
            aria-label={paused ? 'Resume movement' : 'Pause movement'}
            onClick={() => {
              room.current?.setPaused(!paused);
              setPaused(!paused);
            }}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? 'Resume' : 'Pause'}
          </button>
          <button className={meeting && assembled ? 'btn btn-primary h-8 px-2.5 text-[12.5px]' : control} onClick={() => onOpen('deliver', 'discussion')}>
            <MessagesSquare size={13} /> {meeting && assembled ? 'Open discussion ↗' : 'Discussion room ↗'}
          </button>
        </div>
      </div>
      {failed ? (
        <p className="p-6 text-[13px] text-muted">The studio room could not load. The work is all reachable from the stages below.</p>
      ) : (
        <div ref={host} />
      )}
    </section>
  );
}
