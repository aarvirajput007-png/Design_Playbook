/**
 * What the team has learned from the owner: each correction, the rule it became, and how it's
 * enforced. A hard rule for every project — see docs/studio-engine.md → Never repeat a lesson.
 */
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gauge, ScanEye, X } from 'lucide-react';
import { api } from '../lib/api';
import type { Lesson } from './lessons';
import { Avatar } from './Avatar';
import { Modal } from './ui';
import { madeWhen } from '../board/MadeBy';

export function useLessons() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  useEffect(() => {
    const load = () => api.lessons().then(setLessons).catch(() => setLessons([]));
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, []);
  return lessons;
}

export function LessonsDialog({ onClose }: { onClose: () => void }) {
  const head = useId();
  const lessons = useLessons();
  const list = [...(lessons ?? [])].sort((a, b) => b.at.localeCompare(a.at));
  return createPortal(
    <Modal labelledBy={head} onClose={onClose} className="max-h-full w-full max-w-[860px] rounded-[20px]">
      <header className="flex shrink-0 items-start gap-4 border-b border-line px-7 py-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps">Lessons from you</span>
          <h2 id={head} className="font-display text-[22px] font-medium tracking-[-0.02em]">
            Every correction you make becomes a rule
          </h2>
          <p className="text-[13px] text-muted">The team reads these before every run, on every project. Noor checks each one in her inspection; a repeat fails the work before it reaches you.</p>
        </div>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </header>
      <ol className="flex min-h-0 flex-col divide-y divide-line overflow-y-auto">
        {!lessons && <li className="px-7 py-6 text-[13px] text-muted">Loading…</li>}
        {lessons && !list.length && <li className="px-7 py-6 text-[13px] text-muted">No lessons yet.</li>}
        {list.map((l) => (
          <li key={l.id} className="flex flex-col gap-3 px-7 py-5">
            <div className="flex items-center gap-3 text-[12px] text-muted">
              <span className="font-mono">{l.id}</span>
              <span>{madeWhen(l.at)}</span>
              {l.project && <span>· {l.project}</span>}
              <span className="ml-auto flex items-center gap-1.5">
                Owned by
                {l.owner.map((o) => (
                  <Avatar key={o} id={o} size={20} />
                ))}
              </span>
            </div>
            <blockquote className="border-l-2 border-accent pl-3 text-[13.5px] italic leading-relaxed">“{l.said}”</blockquote>
            {l.wrong !== '—' && (
              <p className="text-[13px] leading-relaxed text-muted">
                <span className="font-medium text-ink">What went wrong · </span>
                {l.wrong}
              </p>
            )}
            <p className="text-[14px] font-medium leading-relaxed">{l.rule}</p>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-hover px-2 py-1 text-[12px] text-muted">
              {l.enforced.by === 'gate' ? <Gauge size={13} /> : <ScanEye size={13} />}
              {l.enforced.by === 'gate' ? 'Measured' : 'Noor’s inspection'}: {l.enforced.what}
            </span>
          </li>
        ))}
      </ol>
    </Modal>,
    document.body,
  );
}
