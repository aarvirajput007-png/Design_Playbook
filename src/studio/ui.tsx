/** Small shared pieces for Studio: status chips, tabs, labelled fields, the modal shell. */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle, Check, CircleDashed, Clock, Eye, Hourglass, MessageCircleQuestion, RefreshCw } from 'lucide-react';
import type { StageStatus } from './types';
import { STATUS_LABEL } from './helpers';
import type { SaveState } from './store';

const STATUS_STYLE: Record<StageStatus, { cls: string; icon: typeof Check }> = {
  upcoming: { cls: 'border-line text-muted', icon: CircleDashed },
  working: { cls: 'border-[#3c4d66] bg-[#1d2633] text-[#a9c2ea]', icon: Hourglass },
  needs_input: { cls: 'border-[#5c4a22] bg-[#2a2416] text-[#f1c45c]', icon: MessageCircleQuestion },
  needs_review: { cls: 'border-accent/45 bg-accent/10 text-accent', icon: Eye },
  approved: { cls: 'border-quiet-border/60 bg-quiet/50 text-quiet-text', icon: Check },
  stale: { cls: 'border-[#6a4620] bg-[#2b2016] text-[#f5a656]', icon: RefreshCw },
  failed: { cls: 'border-[#6b2b2b] bg-[#2c1a1a] text-[#f28b8b]', icon: AlertTriangle },
};

export function StatusChip({ status, small }: { status: StageStatus; small?: boolean }) {
  const s = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${small ? 'h-[22px] px-2 text-[11px]' : 'h-6 px-2.5 text-[11.5px]'} ${s.cls}`}>
      <s.icon size={small ? 11 : 12} strokeWidth={2.2} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function StatusDot({ status }: { status: StageStatus }) {
  const color = { upcoming: '#4a5352', working: '#7fa5f0', needs_input: '#f1c45c', needs_review: '#c5f48b', approved: '#9cc77a', stale: '#f5a656', failed: '#f28b8b' }[status];
  return <span className="inline-block size-2 shrink-0 rounded-full" style={{ background: color }} aria-hidden />;
}

/** Full-width segmented tabs (Forma's workspace tabs, in Form's seg-group). */
export function Tabs<T extends string>({ tabs, value, onChange, label, count }: { tabs: readonly { id: T; label: string }[]; value: T; onChange: (t: T) => void; label: string; count?: Partial<Record<T, number>> }) {
  return (
    <div className="seg-group w-full" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} data-active={value === t.id} className="seg flex-1 justify-center" onClick={() => onChange(t.id)}>
          {t.label}
          {count?.[t.id] ? <span className="grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#f1c45c] px-1 text-[10.5px] font-semibold text-[#2a2416]">{count[t.id]}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function FieldLabel({ htmlFor, children, hint }: { htmlFor: string; children: ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[12.5px] font-medium text-ink">
        {children}
      </label>
      {hint && <span className="text-[11.5px] text-muted">{hint}</span>}
    </div>
  );
}

export function TextArea({ label, value, onChange, rows = 3, placeholder, hint, required }: { label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string; hint?: string; required?: boolean }) {
  const id = useId();
  const empty = required && !(value ?? '').trim();
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel htmlFor={id} hint={hint ?? (required ? (empty ? 'Required' : undefined) : 'Optional')}>
        {label}
      </FieldLabel>
      <textarea id={id} className="field h-auto resize-y py-2 leading-relaxed" rows={rows} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-required={required || undefined} />
    </div>
  );
}

export function SaveBadge({ state }: { state: SaveState }) {
  const text = { saved: 'Saved', pending: 'Unsaved', saving: 'Saving…', error: 'Not saved — retrying on next edit' }[state];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] ${state === 'error' ? 'text-[#f28b8b]' : 'text-muted'}`} role="status" aria-live="polite">
      {state === 'saved' ? <Check size={13} className="text-accent" /> : state === 'error' ? <AlertTriangle size={13} /> : <Clock size={13} />}
      {text}
    </span>
  );
}

/** Card for "nothing here yet": says who owns the work and how it gets made, honestly. */
export function Waiting({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-line px-6 py-7">
      <span className="font-display text-[17px] font-medium tracking-[-0.01em]">{title}</span>
      {children && <div className="max-w-[560px] text-[13px] leading-relaxed text-muted">{children}</div>}
      {action}
    </div>
  );
}

/** A spinner-less waiting ring that respects reduced motion. */
export function Spinner({ size = 16 }: { size?: number }) {
  return <span className="studio-spin inline-block shrink-0 rounded-full border-2 border-accent/25 border-t-accent" style={{ width: size, height: size }} aria-hidden />;
}

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Modal shell: role=dialog, aria-modal, focus trapped inside, Escape closes, focus returns on close. */
export function Modal({ labelledBy, onClose, children, className = '', overlayClass = 'p-6' }: { labelledBy: string; onClose: () => void; children: ReactNode; className?: string; overlayClass?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    // start on the field marked data-autofocus, else on the dialog itself (no stray focus ring)
    (el.querySelector<HTMLElement>('[data-autofocus]') ?? el).focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current();
      } else if (e.key === 'Tab') {
        const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
        if (!items.length) return;
        const a = items[0];
        const z = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === a || !el.contains(document.activeElement))) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, []);
  return (
    <div className={`fixed inset-0 z-40 grid place-items-center bg-black/55 backdrop-blur-[2px] ${overlayClass}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} className={`fade-in flex flex-col overflow-hidden border border-line bg-canvas shadow-2xl outline-none ${className}`}>
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="label-caps">{children}</h3>
      {aside}
    </div>
  );
}
