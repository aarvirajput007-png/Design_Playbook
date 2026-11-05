/**
 * The Studio team's mark on what they made: their faces (lead first) and when. On a Board page
 * row, beside a frame's name on the canvas, on a design version and on an illustration, so the
 * owner can tell the team's work from his own at a glance.
 */
import { Avatar } from '../studio/Avatar';
import { SPECIALISTS, type SpecialistId } from '../studio/types';
import type { MadeBy } from './types';

const nameOf = (id: string) => SPECIALISTS.find((s) => s.id === id);

/** "5 Nov, 14:57", or "today, 14:57" */
export function madeWhen(iso: string, withTime = true): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date().toDateString() === d.toDateString();
  const day = today ? 'today' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return withTime && iso.includes('T') ? `${day}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}` : day;
}

/** "Made by the Studio team: Noor (Art director), Jules (Visual & system designer) · 5 Nov, 14:57" */
export function madeTitle(m: MadeBy): string {
  const people = m.team.map((id) => {
    const s = nameOf(id);
    return s ? `${s.name} (${s.role})` : id;
  });
  return `Made by the Studio team: ${people.join(', ')}${m.what ? ` — ${m.what}` : ''} · ${madeWhen(m.at)}`;
}

export function TeamFaces({ m, size = 16, date = false, className = '' }: { m: MadeBy; size?: 14 | 16 | 20 | 24; date?: boolean | 'day'; className?: string }) {
  const ids = m.team.filter((id) => nameOf(id));
  if (!ids.length) return null;
  return (
    <span data-made-by={ids.join(' ')} className={`inline-flex shrink-0 items-center gap-1.5 ${className}`} title={madeTitle(m)}>
      <span className="flex" style={{ marginRight: 0 }}>
        {ids.slice(0, 4).map((id, i) => (
          <span key={id} className="rounded-full ring-[1.5px] ring-[#2c2c2c]" style={{ marginLeft: i ? -size / 3 : 0, zIndex: 10 - i }}>
            <Avatar id={id as SpecialistId} size={size} />
          </span>
        ))}
      </span>
      {date && <span className="whitespace-nowrap text-[10.5px] font-normal text-[#9a9a9a]">{madeWhen(m.at, date !== 'day')}</span>}
    </span>
  );
}
