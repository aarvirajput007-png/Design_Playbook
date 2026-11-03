/**
 * Studio: a requirement goes through Brief → Define → Explore → Design → Deliver, each stage owned
 * by named specialists, ending in a three-round discussion and your decision. Routes:
 * #/studio · #/studio/<project> · #/studio/<project>/<stage>[/<tab>] (the workspace dialog) ·
 * #/studio/<project>/storyboard (the case-study view).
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

type Route = { id?: string; stage?: StageId; tab?: string; story?: boolean };
function read(): Route {
  const [, id, stage, tab] = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (stage === 'storyboard') return { id: id || undefined, story: true };
  return { id: id || undefined, stage: STAGE_IDS.includes(stage as StageId) ? (stage as StageId) : undefined, tab: tab || undefined };
}
const go = (r: Route) => {
  window.location.hash = ['/studio', r.id, r.id && (r.story ? 'storyboard' : r.stage), r.id && r.stage && r.tab].filter(Boolean).join('/');
};

export function StudioPage() {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return <div className="studio-scope">{route.id ? <ProjectView key={route.id} id={route.id} stage={route.stage} tab={route.tab} story={route.story} /> : <ProjectList onOpen={(id) => go({ id })} onStory={(id) => go({ id, story: true })} onDiscussion={(id) => go({ id, stage: 'deliver', tab: 'discussion' })} />}</div>;
}

function ProjectView({ id, stage, tab, story }: { id: string; stage?: StageId; tab?: string; story?: boolean }) {
  const store = useProject(id);
  const toast = useToast();
  const p = store.project;
  const setHero = useContext(PageHeroContext);
  const back = () => go({});
  const brand = kitName(p?.brand);
  const sub = p ? [inputKindLabel(p.inputKind), brand && `${brand} kit`, `${approvedCount(p)} / 5 stages approved`, `brief v${p.contextVersion}`].filter(Boolean).join(' · ') : undefined;
  useEffect(() => {
    setHero(p ? { kicker: story ? 'Storyboard' : requestTypeLabel(p.requestType), headline: p.title, sub, onBack: back } : store.missing ? { kicker: 'Studio', headline: 'Project not found', onBack: back } : null);
    // the back handler is stable in effect; re-register when what the hero shows changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.title, p?.requestType, sub, store.missing, setHero, story]);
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
  if (story) return <Storyboard p={p} onOpen={(s, t) => go({ id, stage: s, tab: t })} />;
  return (
    <>
      <Overview
        p={p}
        save={store.save}
        onStory={() => go({ id, story: true })}
        onOpen={(s, t) => go({ id, stage: s, tab: t })}
        onDelete={async () => {
          await store.flush();
          await api.deleteProject(id);
          toast(`Deleted ${p.title}`);
          back();
        }}
      />
      {stage && <Workspace store={store} stage={stage} tab={tab} onNavigate={(s, t) => go({ id, stage: s, tab: t })} onClose={() => go({ id })} />}
    </>
  );
}
