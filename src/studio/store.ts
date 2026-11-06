/**
 * Studio project state. The app and Claude Code both write data/projects/<id>.json, so every save
 * carries the updatedAt we loaded (base); the server answers 409 when the engine wrote newer
 * work, and we reload rather than overwrite it. Window focus re-reads the file so engine output
 * appears when the owner comes back.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import type { Project } from './types';
import { normalizeProject } from './helpers';

export type SaveState = 'saved' | 'pending' | 'saving' | 'error';

export function useProjects() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    api
      .projects()
      .then((p) => {
        setProjects(p.map(normalizeProject));
        setError(false);
      })
      .catch(() => setError(true));
  }, []);
  useEffect(() => {
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);
  return { projects, error, reload: load };
}

const is409 = (e: unknown) => e instanceof Error && e.message.startsWith('409');

export function useProject(id: string) {
  const toast = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [missing, setMissing] = useState(false);
  const [save, setSave] = useState<SaveState>('saved');
  const base = useRef<string | undefined>(undefined);
  const latest = useRef<Project | null>(null);
  const dirty = useRef(false);
  const inFlight = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const adopt = useCallback((p: Project) => {
    const n = normalizeProject(p);
    base.current = n.updatedAt;
    latest.current = n;
    dirty.current = false;
    setProject(n);
  }, []);

  const reload = useCallback(
    async (quiet = true) => {
      try {
        const p = await api.project(id);
        if (dirty.current || inFlight.current) return;
        if (!latest.current || p.updatedAt !== base.current) {
          adopt(p);
          if (!quiet) toast('The team updated this project — reloaded the latest version');
        }
        setMissing(false);
      } catch {
        if (!latest.current) setMissing(true);
      }
    },
    [id, adopt, toast],
  );

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (!dirty.current || !latest.current) return;
    if (inFlight.current) {
      // a save is running: try again once it lands
      timer.current = window.setTimeout(flush, 200);
      return;
    }
    const sending = latest.current;
    dirty.current = false;
    inFlight.current = true;
    setSave('saving');
    try {
      const saved = await api.saveProject(sending, base.current);
      base.current = saved.updatedAt;
      if (latest.current === sending) {
        latest.current = saved;
        setProject(saved);
      } else if (latest.current) latest.current = { ...latest.current, updatedAt: saved.updatedAt };
      setSave(dirty.current ? 'pending' : 'saved');
    } catch (e) {
      if (is409(e)) {
        inFlight.current = false;
        dirty.current = false;
        const p = await api.project(id).catch(() => null);
        if (p) adopt(p);
        setSave('saved');
        toast('The team updated this project — reloaded the latest version');
        return;
      }
      dirty.current = true;
      setSave('error');
    } finally {
      inFlight.current = false;
    }
  }, [id, adopt, toast]);

  /** change the project: mutate the cloned draft in place. now = save immediately (queueing work) */
  const update = useCallback(
    (fn: (d: Project) => void, opts?: { now?: boolean }) => {
      if (!latest.current) return;
      const d = structuredClone(latest.current);
      fn(d);
      latest.current = d;
      dirty.current = true;
      setProject(d);
      setSave('pending');
      window.clearTimeout(timer.current);
      if (opts?.now) void flush();
      else timer.current = window.setTimeout(flush, 600);
    },
    [flush],
  );

  useEffect(() => {
    latest.current = null;
    base.current = undefined;
    setProject(null);
    void reload();
    const onFocus = () => void reload(false);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      void flush();
    };
  }, [id, reload, flush]);

  // while the engine has work queued, look for its output every few seconds as well
  const waiting = !!project && (project.requests.length > 0 || project.discussion.status === 'running');
  useEffect(() => {
    if (!waiting) return;
    const t = window.setInterval(() => document.visibilityState === 'visible' && void reload(false), 5000);
    return () => window.clearInterval(t);
  }, [waiting, reload]);

  return { project, missing, save, update, flush, reload };
}

export type ProjectStore = ReturnType<typeof useProject>;
