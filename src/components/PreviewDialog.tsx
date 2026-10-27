import { useCallback, useEffect, useRef, useState } from 'react';
import { AppWindow, ChevronLeft, ChevronRight, Code, Component, Crown, Eye, EyeOff, Grid3x3, Pencil, X } from 'lucide-react';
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

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-6 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex h-full max-h-[860px] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-5">
          <div className="flex min-w-0 flex-col">
            <h2 className="text-[15px] font-semibold leading-tight">{item.name}</h2>
            <span className="truncate text-[12px] text-muted">{item.description}</span>
          </div>
          {canContext && (
            <div className="ml-3 flex rounded-lg border border-line bg-white p-0.5" role="tablist">
              {[false, true].map((c) => (
                <button key={String(c)} className="seg gap-1.5" data-active={inContext === c} onClick={() => onContext(c)}>
                  {c ? <AppWindow size={13} /> : <Component size={13} />}
                  {c ? 'In context' : 'Component'}
                </button>
              ))}
            </div>
          )}
          <div className="ml-auto flex items-center gap-1">
            {eye && (
              <button className="icon-btn flex w-auto gap-1 px-2 font-mono text-[11px]" data-active={grid > 0} onClick={() => setGrid(GRIDS[(GRIDS.indexOf(grid) + 1) % GRIDS.length])} title="Cycle grid: off / 4pt / 8pt">
                <Grid3x3 size={15} />
                {grid ? grid : 'off'}
              </button>
            )}
            <button className="btn h-8 text-[12.5px]" data-active={eye} onClick={() => setEye(!eye)}>
              {eye ? <EyeOff size={14} /> : <Eye size={14} />}
              {eye ? 'Hide spacing' : 'Show spacing'}
            </button>
            {onEdit && (
              <button className="btn h-8 text-[12.5px]" onClick={onEdit}>
                <Pencil size={13} /> Edit
              </button>
            )}
            <button className="icon-btn ml-1" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_420px]">
          <div className="relative min-h-0 bg-[#f3f2ef]">
            <Preview ref={preview} variation={v} eye={eye} grid={grid} context={inContext} height="100%" maxScale={inContext ? 1.1 : 1.25} />
            {list.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute left-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-md hover:bg-[#fafaf9]" aria-label="Previous variation">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={() => go(1)} className="absolute right-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-md hover:bg-[#fafaf9]" aria-label="Next variation">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          <aside className="flex min-h-0 flex-col border-l border-line">
            <div className="flex shrink-0 gap-1 border-b border-line px-4" role="tablist">
              {TABS.map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`-mb-px border-b-2 px-2.5 py-3 text-[13px] font-medium ${tab === t ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}
                >
                  {t}
                  {t === 'Logic' && !logic && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-[#f79009] align-middle" title="Being written" />}
                </button>
              ))}
            </div>
            {tab === 'Specs' && (
              <div className="overflow-y-auto p-5">
                <SpecsTab getRoot={getRoot} variation={v} platform={platform} />
              </div>
            )}
            {tab === 'Logic' && (
              <div className="overflow-y-auto p-5">
                <LogicTab logic={logic} platform={platform} />
              </div>
            )}
            {tab === 'Prompt' && (
              <div className="overflow-y-auto p-5">
                <PromptTab item={item} variation={v} logic={logic} getRoot={getRoot} />
              </div>
            )}
            <div className={`flex flex-col gap-5 overflow-y-auto p-5 ${tab === 'Variations' ? '' : 'hidden'}`}>
              <div className="flex flex-col gap-2">
                <span className="label-caps">{list.length} variations</span>
                {list.map((x, k) => (
                  // a div, not a button: the thumbnail itself can contain buttons
                  <div
                    key={x.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onIndex(k)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onIndex(k))}
                    className={`group/var relative flex cursor-pointer flex-col overflow-hidden rounded-xl text-left transition-shadow ${k === index ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-[#cfcec9]'}`}
                  >
                    <div className="pointer-events-none bg-[#f2f1ed]">
                      <Preview variation={x} eye={false} grid={0} height={150} bare maxScale={0.9} />
                    </div>
                    {k > 0 && (
                      <button
                        className="tile-float absolute right-2 top-2 inline-flex h-7 items-center gap-1.5 px-2.5 text-[12px] font-medium text-ink opacity-0 transition-opacity hover:text-[#93630b] focus-visible:opacity-100 group-hover/var:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMakeBest(k);
                        }}
                      >
                        <Crown size={13} /> Make best
                      </button>
                    )}
                    <div className="flex items-center gap-2 px-3 py-2 text-[13px]">
                      <span className={`truncate ${k === index ? 'font-semibold text-ink' : 'text-muted'}`}>{x.label}</span>
                      {k === 0 && (
                        <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-md bg-[#fff4d6] px-1.5 py-0.5 text-[11px] font-semibold text-[#93630b]">
                          <Crown size={11} /> Best
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="label-caps">Why it works</span>
                  <div className="ml-auto flex items-center gap-1">
                    <button className="btn h-7 px-2.5 text-[12px]" onClick={copyCode} title={`Copy ${LANG_LABEL[LANG_FOR[platform]]}`}>
                      <Code size={13} /> Copy code
                    </button>
                    <button className="btn h-7 px-2.5 text-[12px]" onClick={copyFigma} title="Copy for Figma">
                      <FigmaIcon size={13} /> Figma
                    </button>
                  </div>
                </div>
                {note && <p className="text-[13px] leading-relaxed text-muted">{note}</p>}
                <button className="self-start text-[12.5px] font-medium text-accent hover:underline" onClick={() => setShowCode(!showCode)}>
                  {showCode ? 'Hide code' : `View ${LANG_LABEL[LANG_FOR[platform]]}`}
                </button>
                {showCode && <CodeBlock code={codeFor(v)} label={LANG_LABEL[LANG_FOR[platform]]} />}
              </div>

              {eye && (
                <div className="flex flex-col gap-2">
                  <span className="label-caps">Legend</span>
                  <OverlayLegend />
                </div>
              )}

            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
