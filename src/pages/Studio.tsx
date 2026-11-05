/**
 * Studio: a requirement goes through Brief → Define → Explore → Design → Deliver, each stage owned
 * by named specialists, ending in a three-round discussion and your decision. Routes:
 * #/studio · #/studio/<project> · #/studio/<project>/<stage>[/<tab>] (the workspace dialog) ·
 * #/studio/<project>/storyboard[/<stage>[/<tab>]] (the case-study view, with a stage dialog on top).
 * A dialog always closes back to where it was opened: over the storyboard it stays on the
 * storyboard (same scroll), and ?from=list sends it back to the project list.
 */
import { useContext, useEffect, useState } from 'react';
import { PageHeroContext } from '../layout/AppShell';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { STAGE_IDS, type StageId } from '../studio/types';
import { approvedCount, inputKindLabel, requestTypeLabel } from '../studio/helpers';
import { useProject } from '../studio/store';
import { ProjectList, kitName } from '../studio/ProjectList';
import { Overview } from '../studio/Overview';
import { Workspace } from '../studio/Workspace';
import { Storyboard } from '../studio/Storyboard';
import { Spinner, Waiting } from '../studio/ui';
import { BrainPage } from '../brain/Brain';

type Route = { id?: string; stage?: StageId; tab?: string; story?: boolean; fromList?: boolean; brain?: boolean };
function read(): Route {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?');
  const seg = path.split('/');
  const story = seg[2] === 'storyboard';
  const brain = seg[2] === 'brain';
  const [stage, tab] = story ? seg.slice(3) : seg.slice(2);
  return {
    id: seg[1] || undefined,
    story,
    brain,
    stage: STAGE_IDS.includes(stage as StageId) ? (stage as StageId) : undefined,
    tab: tab || undefined,
    fromList: new URLSearchParams(query).get('from') === 'list',
  };
}
const go = (r: Route) => {
  const path = ['/studio', r.id, r.id && r.brain && 'brain', r.id && r.story && 'storyboard', r.id && r.stage, r.id && r.stage && r.tab].filter(Boolean).join('/');
  window.location.hash = path + (r.fromList && r.stage ? '?from=list' : '');
};

export function StudioPage() {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return <div className="studio-scope">{route.id ? <ProjectView key={route.id} id={route.id} stage={route.stage} tab={route.tab} story={route.story} fromList={route.fromList} brain={route.brain} /> : <ProjectList onOpen={(id) => go({ id })} onStory={(id) => go({ id, story: true })} onDiscussion={(id) => go({ id })} />}</div>;
}

function ProjectView({ id, stage, tab, story, fromList, brain }: { id: string; stage?: StageId; tab?: string; story?: boolean; fromList?: boolean; brain?: boolean }) {
  const store = useProject(id);
  const toast = useToast();
  const p = store.project;
  const setHero = useContext(PageHeroContext);
  const back = () => (brain ? go({ id }) : go({}));
  const brand = kitName(p?.brand);
  const sub = p ? [inputKindLabel(p.inputKind), brand && `${brand} kit`, `${approvedCount(p)} / 5 stages approved`, `brief v${p.contextVersion}`].filter(Boolean).join(' · ') : undefined;
  useEffect(() => {
    setHero(p ? { kicker: brain ? 'Project brain' : story ? 'Storyboard' : requestTypeLabel(p.requestType), headline: p.title, sub: brain ? 'What you told the team, what the Board shows, and what the team learned.' : sub, onBack: back } : store.missing ? { kicker: 'Studio', headline: 'Project not found', onBack: back } : null);
    // the back handler is stable in effect; re-register when what the hero shows changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.title, p?.requestType, sub, store.missing, setHero, story, brain]);
  useEffect(() => () => setHero(null), [setHero]);

  if (store.missing)
    return (
      <div className="px-8 pt-6">
        <Waiting title="This project isn’t in data/projects/." action={<button className="btn" onClick={back}>Back to projects</button>}>
          It may have been deleted, or the link is wrong.
        </Waiting>
      </div>
    );
  if (!p)
    return (
      <div className="flex items-center gap-3 px-8 py-10 text-[13px] text-muted">
        <Spinner /> Loading project…
      </div>
    );
  // the dialog stays on whatever page opened it: the storyboard, or the project list
  const dialog = stage && (
    <Workspace
      store={store}
      stage={stage}
      tab={tab}
      onNavigate={(s, t) => go({ id, story, stage: s, tab: t, fromList })}
      onClose={() => (fromList ? go({}) : go({ id, story }))}
    />
  );
  if (brain)
    return (
      <BrainPage
        p={p}
        onProject={async (patch) => {
          store.update((d) => Object.assign(d, patch), { now: true });
          await store.flush();
        }}
      />
    );
  if (story)
    return (
      <>
        <Storyboard p={p} onOpen={(s, t) => go({ id, story: true, stage: s, tab: t })} />
        {dialog}
      </>
    );
  return (
    <>
      <Overview
        p={p}
        save={store.save}
        onStory={() => go({ id, story: true })}
        onBrain={() => go({ id, brain: true })}
        onOpen={(s, t) => go({ id, stage: s, tab: t })}
        onDelete={async () => {
          await store.flush();
          await api.deleteProject(id);
          toast(`Deleted ${p.title}`);
          back();
        }}
      />
      {dialog}
    </>
  );
}
