import { useCallback, useEffect, useRef, useState } from 'react';
import { AppWindow, Check, ChevronLeft, ChevronRight, Code, Component, Crown, Eye, EyeOff, Grid3x3, Pencil, X } from 'lucide-react';
import type { LibraryItem, Platform, Variation } from '../types';
import { codeFor, LANG_FOR, LANG_LABEL } from '../renderers';
import { copyForFigma, copyText } from '../lib/copy';
import { useToast } from '../lib/toast';
import { Preview, type PreviewHandle } from './Preview';
import { OverlayLegend } from './SpacingOverlay';
import { CodeBlock } from './CodeBlock';
import { FigmaIcon } from './FigmaIcon';
import { HAS_CONTEXT } from './ContextScene';
import { LogicTab, PromptTab, SpecsTab } from './PatternSheet';
import { useLogic } from '../lib/spec-sheet';
import { SeenIn } from './SeenIn';

const TABS = ['Variations', 'Specs', 'Logic', 'Prompt'] as const;

const GRIDS = [0, 4, 8];

/** Full-size view of one item's variations: room for the in-context scene and readable redlines. */
export function PreviewDialog({
  item,
  list,
  index,
  platform,
  context,
  initialEye,
  onIndex,
  onContext,
  onMakeBest,
  onEdit,
  flow,
  onClose,
}: {
  item: LibraryItem;
  list: Variation[];
  index: number;
  platform: Platform;
  context: boolean;
  initialEye: boolean;
  onIndex: (i: number) => void;
  onContext: (c: boolean) => void;
  /** Promote the variation at this index to Best. */
  onMakeBest: (index: number) => void;
  onEdit?: () => void;
  /** Kit mode: the variations are ordered screens of one flow. */
  flow?: boolean;
  onClose: () => void;
}) {
  const v = list[index];
  const [eye, setEye] = useState(initialEye);
  const [grid, setGrid] = useState(0);
  const [showCode, setShowCode] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Variations');
  const logic = useLogic()[item.id];
  const note = logic?.notes?.[v.id] ?? v.notes;
  const getRoot = useCallback(() => preview.current?.target()?.el ?? null, []);
  const preview = useRef<PreviewHandle>(null);
  const toast = useToast();
  const canContext = HAS_CONTEXT.has(v.render);
  const inContext = context && canContext;
  const go = (d: number) => onIndex((index + d + list.length) % list.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && list.length > 1) go(-1);
      else if (e.key === 'ArrowRight' && list.length > 1) go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const copyFigma = async () => {
    const t = preview.current?.target();
    if (!t) return;
    await copyForFigma(t.el, t.scale, `${item.name} · ${v.label}`, platform);
    toast('Copied · press ⌘V in Figma to paste with auto layout');
  };
  const copyCode = async () => {
    await copyText(codeFor(v));
    toast(`${LANG_LABEL[LANG_FOR[platform]]} copied`);
  };

  const mixed = new Set(list.map((x) => x.platform)).size > 1;
  const summary = (x: Variation) => {
    const n = logic?.notes?.[x.id] ?? x.notes ?? '';
    return n.split(/(?<=[.:;])\s/)[0].replace(/[.:;]$/, '');
  };

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-6 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex h-full max-h-[880px] w-full max-w-[1360px] flex-col overflow-hidden rounded-[20px] border border-line bg-canvas shadow-2xl">
        <header className="relative flex shrink-0 items-center gap-3 border-b border-line px-7 py-5">
          <h2 className="min-w-0 truncate text-[18px] font-semibold leading-tight tracking-[-0.01em]">{item.name}</h2>
          <div className="absolute left-1/2 flex -translate-x-1/2 rounded-xl border border-[#2e3735] bg-[#101515] p-1" role="tablist">
            {[false, true].map((c) => {
              const active = inContext === c;
              const disabled = c && !canContext;
              return (
                <button
                  key={String(c)}
                  role="tab"
                  aria-selected={active}
                  disabled={disabled}
                  title={disabled ? 'No in-context scene for this variation yet' : undefined}
                  onClick={() => onContext(c)}
                  className={`flex h-8 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors ${
                    active ? 'bg-tab-active text-tab-active-text shadow-sm' : disabled ? 'cursor-not-allowed text-[#5a6563]' : 'text-muted hover:text-ink'
                  }`}
                >
                  {c ? <AppWindow size={14} /> : <Component size={14} />}
                  {c ? 'In context' : 'Component'}
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {eye && (
              <button className="btn h-9 gap-1 px-2.5 font-mono text-[11.5px]" data-active={grid > 0} onClick={() => setGrid(GRIDS[(GRIDS.indexOf(grid) + 1) % GRIDS.length])} title="Cycle grid: off / 4pt / 8pt">
                <Grid3x3 size={15} />
                {grid ? grid : 'off'}
              </button>
            )}
            <button className="btn h-9 px-3.5 text-[13px]" data-active={eye} onClick={() => setEye(!eye)}>
              {eye ? <EyeOff size={15} /> : <Eye size={15} />}
              {eye ? 'Hide spacing' : 'Show spacing'}
            </button>
            {onEdit && (
              <button className="btn h-9 px-3.5 text-[13px]" onClick={onEdit}>
                <Pencil size={14} /> Edit
              </button>
            )}
            <button className="icon-btn ml-1" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_440px]">
          <div className="preview-stage relative flex min-h-0 flex-col">
            <div className="min-h-0 flex-1">
              <Preview ref={preview} variation={v} eye={eye} grid={grid} context={inContext} height="100%" maxScale={inContext ? 1.1 : 1.25} />
            </div>
            <div className="flex shrink-0 items-center gap-3 px-7 pb-5">
              <span className="text-[12.5px] text-[#84977f]">
                {canContext ? 'Inspect the component, then see where it sits in context.' : 'Inspect the component; turn on Show spacing for redlines.'}
              </span>
              {list.length > 1 && (
                <div className="ml-auto flex items-center gap-2.5">
                  <button onClick={() => go(-1)} className="grid size-8 place-items-center rounded-full border border-preview-line bg-surface text-ink hover:bg-hover" aria-label="Previous variation">
                    <ChevronLeft size={16} />
                  </button>
                  <span className="min-w-[38px] text-center text-[12px] text-muted tabular-nums">
                    {index + 1} / {list.length}
                  </span>
                  <button onClick={() => go(1)} className="grid size-8 place-items-center rounded-full border border-preview-line bg-surface text-ink hover:bg-hover" aria-label="Next variation">
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <aside className="flex min-h-0 flex-col border-l border-line">
            <div className="grid shrink-0 grid-cols-4 border-b border-line px-3" role="tablist">
              {TABS.map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`-mb-px border-b-2 py-4 text-center text-[13.5px] font-medium transition-colors ${tab === t ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}
                >
                  {t}
                  {t === 'Logic' && !logic && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-[#f79009] align-middle" title="Being written" />}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {tab === 'Specs' && (
                <div className="p-6">
                  <SpecsTab getRoot={getRoot} variation={v} platform={platform} />
                </div>
              )}
              {tab === 'Logic' && (
                <div className="p-6">
                  <LogicTab logic={logic} platform={platform} />
                </div>
              )}
              {tab === 'Prompt' && (
                <div className="p-6">
                  <PromptTab item={item} variation={v} logic={logic} getRoot={getRoot} />
                </div>
              )}
              {tab === 'Variations' && (
                <div className="flex flex-col gap-7 p-6">
                  <div className="flex flex-col gap-2.5">
                    <span className="label-caps">{flow ? 'Screens in this flow' : 'Choose a variation'}</span>
                    {list.map((x, k) => {
                      const on = k === index;
                      return (
                        // a div, not a button: it holds the Make best button
                        <div
                          key={x.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={on}
                          onClick={() => onIndex(k)}
                          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onIndex(k))}
                          className={`group/var flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                            on ? 'border-[#9abb75] bg-[#344a2e] shadow-[0_0_0_2px_rgba(154,187,117,0.08)]' : 'border-line hover:border-[#4a5a4c] hover:bg-hover'
                          }`}
                        >
                          <span className="w-5 shrink-0 self-start pt-px font-mono text-[11.5px] text-muted tabular-nums">{String(k + 1).padStart(2, '0')}</span>
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className={`truncate text-[14px] ${on ? 'font-semibold text-ink' : 'font-medium text-ink'}`}>{x.label}</span>
                              {mixed && (
                                <span className="shrink-0 rounded bg-[#242a2b] px-1.5 py-px text-[10px] font-medium uppercase tracking-[0.08em] text-muted">{x.platform}</span>
                              )}
                              {k === 0 && !flow && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#4a3d14] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#ecc75f]">
                                  <Crown size={10} /> Best
                                </span>
                              )}
                            </div>
                            {summary(x) && <span className="truncate text-[12.5px] text-muted">{summary(x)}</span>}
                          </div>
                          {k > 0 && !flow && (
                            <button
                              className="hidden h-7 shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2 text-[11.5px] font-medium text-ink hover:text-[#ecc75f] group-hover/var:inline-flex"
                              onClick={(e) => {
                                e.stopPropagation();
                                onMakeBest(k);
                              }}
                            >
                              <Crown size={12} /> Make best
                            </button>
                          )}
                          {on ? <Check size={16} className="shrink-0 text-ink" /> : <ChevronRight size={16} className="shrink-0 text-muted group-hover/var:hidden" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3">
                    <span className="label-caps">{flow ? 'Why this screen' : 'Why it works'}</span>
                    <h3 className="text-[19px] font-semibold leading-tight tracking-[-0.01em]">{v.label}</h3>
                    {note && <p className="text-[13.5px] leading-[1.65] text-muted">{note}</p>}
                    <button className="inline-flex items-center gap-1.5 self-start text-[13px] font-medium text-ink hover:underline" onClick={() => setShowCode(!showCode)}>
                      {showCode ? 'Hide code' : `View ${LANG_LABEL[LANG_FOR[platform]]}`} <ChevronRight size={14} className={showCode ? 'rotate-90' : ''} />
                    </button>
                    {showCode && <CodeBlock code={codeFor(v)} label={LANG_LABEL[LANG_FOR[platform]]} />}
                  </div>

                  {!flow && <SeenIn componentId={item.id} variation={v} />}

                  {eye && (
                    <div className="flex flex-col gap-2">
                      <span className="label-caps">Legend</span>
                      <OverlayLegend />
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="flex shrink-0 flex-col gap-2.5 border-t border-line px-6 pt-4 pb-5">
              <div className="grid grid-cols-2 gap-3">
                <button className="btn h-11 justify-center text-[13.5px]" onClick={copyCode}>
                  <Code size={15} /> Copy code
                </button>
                <button className="btn btn-primary h-11 justify-center rounded-xl text-[13.5px]" onClick={copyFigma}>
                  <FigmaIcon size={15} /> Copy for Figma
                </button>
              </div>
              <span className="text-[11.5px] text-muted">
                Figma: auto-layout frames, paste with ⌘V · Code: {LANG_LABEL[LANG_FOR[platform]]}
              </span>
            </footer>
          </aside>
        </div>
      </div>
    </div>
  );
}
