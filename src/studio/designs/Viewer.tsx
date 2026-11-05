/**
 * The final design, read with its reasoning: each screen at full width, numbered pins placed on
 * the real elements (measured from data-pin), the pin's plain-language explanation under it, a
 * Before / After against today's kit screen, and a full-size view.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { madeWhen, TeamFaces } from '../../board/MadeBy';
import { SPECIALISTS } from '../types';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Copy, Eye, EyeOff, Maximize2, Minus, Plus, RefreshCw, X } from 'lucide-react';
import { KITS, fontsUrl, type Kit } from '../../styles/kits';
import { SCREEN_H, SCREEN_W } from '../../styles/KitScreens';
import { OPERATIONS, TECHNIQUES } from '../../iris/taxonomy';
import { copyForFigma } from '../../lib/copy';
import { useToast } from '../../lib/toast';
import { Avatar } from '../Avatar';
import { specialist } from '../helpers';
import type { DesignPin, DesignScreen, FinalDesign } from './types';

const tech = (id: string) => TECHNIQUES.find((t) => t.id === id);
const op = (id: string) => OPERATIONS.find((o) => o.id === id)!;
type Rect = { x: number; y: number; w: number; h: number };

/** A screen scaled to its box, with pins measured from the real elements. */
function Stage({ s, kit, view, showPins, pi, setPi, onRoot, full, w: SW = SCREEN_W, h: SH = SCREEN_H }: { s: DesignScreen; kit: Kit; view: 'after' | 'before'; showPins: boolean; pi: number; setPi: (i: number) => void; onRoot?: (el: HTMLElement | null, scale: number) => void; full?: boolean; w?: number; h?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [rects, setRects] = useState<Record<number, Rect>>({});
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / SW);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [SW]);
  useLayoutEffect(() => {
    const measure = () => {
      const r = root.current;
      if (!r) return;
      const base = r.getBoundingClientRect();
      const k = base.width / SW;
      const out: Record<number, Rect> = {};
      r.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
        const b = el.getBoundingClientRect();
        out[Number(el.dataset.pin)] = { x: (b.left - base.left) / k, y: (b.top - base.top) / k, w: b.width / k, h: b.height / k };
      });
      setRects(out);
    };
    measure();
    const id = setTimeout(measure, 600);
    document.fonts?.ready.then(measure);
    return () => clearTimeout(id);
  }, [s.id, scale, view]);
  useEffect(() => {
    onRoot?.(root.current?.firstElementChild as HTMLElement | null, scale);
  }, [scale, s.id, view, onRoot]);
  const pins = view === 'after' && showPins;
  // pin positions: just outside each element's top-left corner, nudged so no two overlap
  const placed: { i: number; x: number; y: number }[] = [];
  if (pins)
    s.pins.forEach((p, i) => {
      const b = rects[p.n];
      if (!b) return;
      const x = Math.max(14, b.x * scale - 14);
      let y = Math.max(14, b.y * scale + 12);
      while (placed.some((o) => Math.abs(o.x - x) < 28 && Math.abs(o.y - y) < 28)) y += 30;
      placed.push({ i, x, y });
    });
  const r = pins && s.pins[pi] && rects[s.pins[pi].n];
  const C = view === 'before' && s.before ? s.before : s.C;
  return (
    <div ref={box} className={`relative w-full overflow-hidden ${full ? '' : 'rounded-xl ring-1 ring-black/30'}`} style={{ aspectRatio: `${SW} / ${SH}` }}>
      <div ref={root} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${scale})`, transformOrigin: '0 0', fontOpticalSizing: 'none' }}>
        <C k={kit} />
      </div>
      {r && <div className="pointer-events-none absolute rounded-md border-2 border-[#7fd14f] bg-[#9be26b]/10 transition-all duration-300" style={{ left: r.x * scale - 3, top: r.y * scale - 3, width: r.w * scale + 6, height: r.h * scale + 6 }} />}
      {placed.map(({ i, x, y }) => (
        <button
          key={i}
          onClick={() => setPi(i)}
          aria-label={`Pin ${i + 1}: ${tech(s.pins[i].tech)?.name}`}
          aria-pressed={pi === i}
          className={`absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[12px] font-bold shadow-md transition-colors ${pi === i ? 'border-[#1b2614] bg-[#c5f48b] text-[#1b2614]' : 'border-white bg-[#1b2614] text-white hover:bg-[#2e4224]'}`}
          style={{ left: x, top: y }}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

export function DesignViewer({ d: current, compact, versions, onBoard }: { d: FinalDesign; compact?: boolean; versions?: { label: string; d: FinalDesign; team?: string[]; at?: string }[]; onBoard?: () => Promise<void> }) {
  const [boarding, setBoarding] = useState(false);
  const [vi, setVi] = useState(0);
  const d = versions?.[vi]?.d ?? current;
  const toast = useToast();
  // a project without a brand kit still renders; screens then ignore k and carry their own tokens
  const kit = KITS.find((k) => k.id === d.kit) ?? KITS[0];
  const kitLabel = KITS.some((k) => k.id === d.kit) ? `the ${kit.name} kit` : 'its own visual system (no brand kit)';
  const [si, setSi] = useState(0);
  const [pi, setPi] = useState(0);
  const [view, setView] = useState<'after' | 'before'>('after');
  const [showPins, setShowPins] = useState(true);
  const [full, setFull] = useState(false);
  const target = useRef<{ el: HTMLElement | null; scale: number }>({ el: null, scale: 1 });
  const s = d.screens[si];
  const pin = s.pins[pi] ?? s.pins[0];
  useEffect(() => {
    if (document.getElementById('kit-fonts')) return;
    const l = document.createElement('link');
    l.id = 'kit-fonts';
    l.rel = 'stylesheet';
    l.href = fontsUrl();
    document.head.appendChild(l);
  }, []);
  useEffect(() => {
    setPi(0);
    if (!d.screens[si].before) setView('after');
  }, [si, d.screens]);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => {
      // close only the full-size view, not the stage dialog underneath
      if (e.key === 'Escape') {
        e.stopPropagation();
        setFull(false);
      }
      if (e.key === 'ArrowRight') setPi((x) => Math.min(s.pins.length - 1, x + 1));
      if (e.key === 'ArrowLeft') setPi((x) => Math.max(0, x - 1));
    };
    // window capture runs before the stage dialog's document listener
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [full, s.pins.length]);
  const onRoot = useRef((el: HTMLElement | null, scale: number) => {
    target.current = { el, scale };
  }).current;

  const toolbar = (
    <div className="flex flex-wrap items-center gap-3">
      {versions && versions.length > 1 && (
        <select className="field h-9 w-auto" value={vi} onChange={(e) => (setVi(Number(e.target.value)), setSi(0))} aria-label="Version">
          {versions.map((v, i) => (
            <option key={v.label} value={i}>
              {v.label}
              {v.team?.length ? ` — ${v.team.map((t) => SPECIALISTS.find((s) => s.id === t)?.name ?? t).join(' & ')}` : ''}
              {v.at ? ` · ${madeWhen(v.at)}` : ''}
            </option>
          ))}
        </select>
      )}
      {versions?.[vi]?.at && <TeamFaces m={{ team: versions[vi].team?.length ? versions[vi].team! : [d.by], at: versions[vi].at!, what: versions[vi].label }} size={24} date />}
      <div className="seg-group" role="tablist" aria-label="Screens">
        {d.screens.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={si === i} data-active={si === i} className="seg" onClick={() => setSi(i)} title={x.name}>
            <span className="font-mono text-[11px] opacity-60">0{i + 1}</span> {x.short ?? x.name}
          </button>
        ))}
      </div>
      <span className="ml-auto flex items-center gap-2">
        <div className="seg-group" role="radiogroup" aria-label="Compare">
          <button role="radio" aria-checked={view === 'before'} data-active={view === 'before'} className="seg disabled:cursor-not-allowed disabled:opacity-40" disabled={!s.before} onClick={() => setView('before')} title={s.before ? 'Today’s page' : 'A new screen: nothing like it exists today'}>
            Before
          </button>
          <button role="radio" aria-checked={view === 'after'} data-active={view === 'after'} className="seg" onClick={() => setView('after')}>
            After
          </button>
        </div>
        {onBoard && (
          <button
            className="btn btn-primary h-9 whitespace-nowrap"
            disabled={boarding}
            onClick={async () => {
              setBoarding(true);
              try {
                await onBoard();
              } catch {
                toast('Couldn’t build the Board file. Is the Form API running?');
              }
              setBoarding(false);
            }}
          >
            {boarding ? 'Building in Board…' : 'Open in Board'}
          </button>
        )}
        <span className="flex overflow-hidden rounded-lg border border-line">
          <IconBtn label={showPins ? 'Hide pins' : 'Show pins'} onClick={() => setShowPins(!showPins)} disabled={view === 'before'}>
            {showPins ? <EyeOff size={15} /> : <Eye size={15} />}
          </IconBtn>
          <IconBtn
            label="Copy to Figma"
            onClick={async () => {
              const { el, scale } = target.current;
              if (!el) return;
              await copyForFigma(el, scale, `${d.kit || 'Design'} · ${s.name}${view === 'before' ? ' · before' : ''}`, 'web');
              toast('Copied · press ⌘V in Figma to paste with auto layout');
            }}
          >
            <Copy size={15} />
          </IconBtn>
          <IconBtn label="Full size" onClick={() => setFull(true)}>
            <Maximize2 size={15} />
          </IconBtn>
        </span>
      </span>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      {!compact && (
        <div className="grid gap-3 md:grid-cols-3">
          {d.intents.map((x) => {
            const o = op(x.op);
            return (
              <div key={x.op} className="flex flex-col gap-1.5 rounded-xl border bg-surface p-4" style={{ borderColor: `${o.colour}66` }}>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: o.colour }}>
                  Must {o.name.toLowerCase()}
                </span>
                <span className="text-[12.5px] leading-relaxed text-[#c9d0c8]">{x.text}</span>
              </div>
            );
          })}
        </div>
      )}

      {toolbar}
      <Stage s={s} kit={kit} view={view} showPins={showPins} pi={pi} setPi={setPi} onRoot={onRoot} w={d.frame?.w} h={d.frame?.h} />

      {view === 'before' ? (
        <Changes s={s} />
      ) : (
        pin && showPins && <PinPanel pin={pin} i={pi} n={s.pins.length} setPi={setPi} />
      )}
      {view === 'after' && s.changes && <Changes s={s} small />}

      {!compact && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-2.5 rounded-xl border border-[#42523b] bg-[#1a201b] p-5">
            <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-accent">
              <Avatar id="arthur" size={24} /> Handover check · intents served
            </span>
            <ul className="flex flex-col gap-2 text-[12.5px] leading-relaxed text-[#c9d0c8]">
              {d.handover.served.map((x) => (
                <li key={x}>✓ {x}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2.5 rounded-xl border border-[#5c4a22] bg-[#211d15] p-5">
            <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#f1c45c]">Still open before build</span>
            <ul className="flex flex-col gap-2 text-[12.5px] leading-relaxed text-[#c9d0c8]">
              {d.handover.open.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <p className="flex items-center gap-2 text-[11.5px] text-muted">
        <Avatar id={d.by} size={24} /> Built by {specialist(d.by).name} in {kitLabel} from Direction {d.direction}. Example content (prices, filings, numbers) is illustrative.
      </p>

      {full &&
        createPortal(
          <div className="fixed inset-0 z-50 flex flex-col bg-[#0d1110]" role="dialog" aria-modal="true" aria-label={`${s.name}, full size`}>
            <div className="flex shrink-0 items-center gap-3 border-b border-line px-6 py-3">
              <span className="text-[14px] font-medium">{s.name}</span>
              <div className="flex-1">{null}</div>
              {toolbar}
              <button className="icon-btn" onClick={() => setFull(false)} aria-label="Close full size" autoFocus>
                <X size={18} />
              </button>
            </div>
            <div className="grid min-h-0 flex-1 xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="min-h-0 overflow-auto p-6">
                <div className="mx-auto" style={{ maxWidth: (d.frame?.w ?? SCREEN_W) * 1.25 }}>
                  <Stage s={s} kit={kit} view={view} showPins={showPins} pi={pi} setPi={setPi} w={d.frame?.w} h={d.frame?.h} />
                </div>
              </div>
              <aside className="min-h-0 overflow-y-auto border-l border-line p-5">
                {view === 'before' ? <Changes s={s} /> : pin && <PinPanel pin={pin} i={pi} n={s.pins.length} setPi={setPi} stacked />}
              </aside>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function IconBtn({ label, onClick, children, disabled }: { label: string; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="grid h-9 w-10 place-items-center border-r border-line text-muted transition-colors last:border-r-0 hover:bg-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40">
      {children}
    </button>
  );
}

function PinPanel({ pin, i, n, setPi, stacked }: { pin: DesignPin; i: number; n: number; setPi: (i: number) => void; stacked?: boolean }) {
  const t = tech(pin.tech);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid size-7 place-items-center rounded-full bg-accent text-[12px] font-bold text-on-accent">{i + 1}</span>
        <span className="text-[12px] font-semibold uppercase tracking-[0.12em]" style={{ color: t ? op(t.op).colour : undefined }}>
          {t ? `${op(t.op).name} → ${t.name}` : pin.tech}
        </span>
        <span className={`flex flex-wrap items-center gap-1.5 ${stacked ? 'w-full' : 'ml-auto'}`}>
          {t?.law && (
            <a href={`#/guidelines/${t.law.ref}`} className="btn h-8 text-[12px]">
              {t.law.label} <ArrowUpRight size={12} />
            </a>
          )}
          {t && (
            <a href={`#/iris/${t.op}/${t.id}`} className="btn h-8 text-[12px]">
              In Iris <ArrowUpRight size={12} />
            </a>
          )}
          <button className="icon-btn" onClick={() => setPi(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous pin">
            ‹
          </button>
          <span className="font-mono text-[11.5px] text-muted">
            {i + 1}/{n}
          </span>
          <button className="icon-btn" onClick={() => setPi(Math.min(n - 1, i + 1))} disabled={i === n - 1} aria-label="Next pin">
            ›
          </button>
        </span>
      </div>
      <div className={`grid gap-3 ${stacked ? '' : 'md:grid-cols-3'}`}>
        <Part label="What you see">{pin.what}</Part>
        <Part label="Why it works here">{pin.why}</Part>
        <Part label="Watch out" warn>
          {pin.against}
        </Part>
      </div>
    </section>
  );
}

function Changes({ s, small }: { s: DesignScreen; small?: boolean }) {
  const c = s.changes;
  if (!c) return null;
  const col = (title: string, items: string[], icon: ReactNode, cls: string) =>
    items.length > 0 && (
      <div className="flex flex-col gap-2">
        <span className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${cls}`}>
          {icon} {title}
        </span>
        <ul className="flex flex-col gap-1.5 text-[12.5px] leading-relaxed text-[#c9d0c8]">
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    );
  return (
    <section className={`grid gap-5 rounded-xl border border-line bg-surface p-5 ${small ? 'md:grid-cols-3' : 'md:grid-cols-3'}`}>
      {!s.before && !small && <p className="text-[13px] text-muted md:col-span-3">A new screen: nothing like it exists on Moneycontrol today.</p>}
      {col('Added', c.added, <Plus size={12} />, 'text-accent')}
      {col('Changed', c.changed, <RefreshCw size={12} />, 'text-[#f1c45c]')}
      {col('Kept as today', c.kept, <Minus size={12} />, 'text-muted')}
    </section>
  );
}

function Part({ label, children, warn }: { label: string; children: string; warn?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 rounded-lg border p-3.5 ${warn ? 'border-[#4a3e2c] bg-[#221d16]' : 'border-[#2f3c31] bg-[#19221c]'}`}>
      <span className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${warn ? 'text-[#f1c45c]' : 'text-[#a9c18d]'}`}>{label}</span>
      <span className="text-[13.5px] leading-relaxed">{children}</span>
    </div>
  );
}
