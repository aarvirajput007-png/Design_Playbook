import { Pencil, Trash2 } from 'lucide-react';

/** A sidebar row with a count: folders on Illustrations, collections on the motion gallery. */
export function FolderRow({ icon, name, count, active, onClick, onRename, onDelete }: { icon: React.ReactNode; name: string; count: number; active: boolean; onClick: () => void; onRename?: () => void; onDelete?: () => void }) {
  return (
    <div className={`group flex h-9 items-center gap-2.5 rounded-lg pl-2.5 pr-1 text-[13.5px] ${active ? 'bg-tab-active font-medium text-tab-active-text' : 'text-muted hover:bg-hover hover:text-ink'}`}>
      <button className="flex min-w-0 flex-1 items-center gap-2.5 text-left" onClick={onClick}>
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{name}</span>
      </button>
      <span className={`text-[12px] tabular-nums text-muted ${onRename ? 'group-hover:hidden' : ''}`}>{count}</span>
      {onRename && (
        <span className="hidden items-center group-hover:flex">
          <button className="grid size-7 place-items-center rounded-md hover:bg-hover" onClick={onRename} title="Rename" aria-label={`Rename ${name}`}>
            <Pencil size={13} />
          </button>
          <button className="grid size-7 place-items-center rounded-md hover:bg-hover hover:text-[#f97066]" onClick={onDelete} title="Delete folder" aria-label={`Delete ${name}`}>
            <Trash2 size={13} />
          </button>
        </span>
      )}
    </div>
  );
}
