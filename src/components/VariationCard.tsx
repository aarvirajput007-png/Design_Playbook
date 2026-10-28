import { useEffect, useRef, useState } from 'react';
import { AppWindow, ChevronLeft, ChevronRight, Code, Component, Crown, Eye, Maximize2 } from 'lucide-react';
import { FigmaIcon } from './FigmaIcon';
import type { LibraryItem, Platform, Variation } from '../types';
import type { PlatformChoice } from '../lib/platform';
import { codeFor, LANG_FOR, LANG_LABEL } from '../renderers';
import { copyForFigma, copyText } from '../lib/copy';
import { useToast } from '../lib/toast';
import { Preview, type PreviewHandle } from './Preview';
import { CodeBlock } from './CodeBlock';
import { SpecEditor } from './SpecEditor';
import { HAS_CONTEXT } from './ContextScene';
import { PreviewDialog } from './PreviewDialog';

/** Rebuilds item.variations with this platform's slots filled from `ordered`, other platforms untouched. */
function withPlatformOrder(item: LibraryItem, platform: Platform, ordered: Variation[]): Variation[] {
  let k = 0;
  const out: Variation[] = [];
  for (const v of item.variations) {
    if (v.platform !== platform) out.push(v);
    else if (k < ordered.length) out.push(ordered[k++]);
  }
  return [...out, ...ordered.slice(k)];
}

/** Gallery tile: the component is the hero; actions appear on hover, details live in the full preview. */
export function VariationCard({ item, platform, onChange, flow }: { item: LibraryItem; platform: PlatformChoice; onChange: (item: LibraryItem) => void; flow?: boolean }) {
  const list = platform === 'all' ? item.variations : item.variations.filter((v) => v.platform === platform);
  const [idx, setIdx] = useState(0);
  const [showCode, setShowCode] = useState(false);
  const [editing, setEditing] = useState(false);
  const [context, setContext] = useState(false);
  /** Open state of the full-size preview; the value is whether it opens with spacing shown. */
  const [expanded, setExpanded] = useState<{ eye: boolean } | null>(null);
  const preview = useRef<PreviewHandle>(null);
  const toast = useToast();
  // With hundreds of tiles, only draw previews that are on (or near) screen.
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || seen) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setSeen(true), { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  useEffect(() => {
    setIdx(0);
  }, [platform]);
  const i = Math.min(idx, Math.max(0, list.length - 1));
  const v = list[i];

  if (!v) {
    return (
      <div className="rounded-2xl bg-surface p-6 text-[13px] text-muted ring-1 ring-line">
        <div className="font-semibold text-ink">{item.name}</div>
        No {platform} variation yet.
      </div>
    );
  }

  const go = (d: number) => setIdx((i + d + list.length) % list.length);

  const makeBest = (target: Variation = v) => {
    const ordered = [target, ...list.filter((x) => x !== target)];
    onChange({ ...item, variations: withPlatformOrder(item, target.platform, ordered) });
    setIdx(0);
    toast(`“${target.label}” is now the best ${target.platform} variation`);
  };

  const copyFigma = async () => {
    const t = preview.current?.target();
    if (!t) return;
    await copyForFigma(t.el, t.scale, `${item.name} · ${v.label}`, v.platform);
    toast('Copied · press ⌘V in Figma to paste with auto layout');
  };

  const copyCode = async () => {
    await copyText(codeFor(v));
    toast(`${LANG_LABEL[LANG_FOR[v.platform]]} copied`);
  };

  const canContext = HAS_CONTEXT.has(v.render);
  const inContext = context && canContext;
  const lang = LANG_LABEL[LANG_FOR[v?.platform ?? 'web']];

  return (
    <article ref={root} className="tile group/tile flex flex-col">
      {/* Flip: preview on the front, code on the back, same size so the grid never shifts. */}
      <div className="[perspective:1600px]">
        <div
          className="relative transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{ transform: showCode ? 'rotateY(180deg)' : undefined }}
        >
          <div className="tile-canvas group relative overflow-hidden [backface-visibility:hidden]" inert={showCode}>
            <div className="cursor-zoom-in" onClick={() => setExpanded({ eye: false })}>
              {seen ? <Preview ref={preview} variation={v} eye={false} grid={0} context={inContext} crop={inContext} height={300} /> : <div style={{ height: 300 }} />}
            </div>

            {/* top bar: view switch left, quick actions right — both revealed on hover */}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
              {canContext ? (
                <div className="tile-float pointer-events-auto flex p-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 data-[on=true]:opacity-100" data-on={inContext}>
                  {[false, true].map((c) => (
                    <button
                      key={String(c)}
                      onClick={() => setContext(c)}
                      title={c ? 'Show it in a real screen' : 'Show the component on its own'}
                      className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-[7px] px-2.5 text-[12px] font-medium ${inContext === c ? 'bg-tab-active text-tab-active-text' : 'text-muted hover:text-ink'}`}
                    >
                      {c ? <AppWindow size={13} /> : <Component size={13} />}
                      {c ? 'In context' : 'Component'}
                    </button>
                  ))}
                </div>
              ) : (
                <span />
              )}
              <div className="tile-float pointer-events-auto flex items-center p-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <button className="tile-icon" onClick={() => setShowCode(true)} title={`View ${lang}`} aria-label="View code">
                  <Code size={15} />
                </button>
                <button className="tile-icon" onClick={copyFigma} title="Copy for Figma" aria-label="Copy for Figma">
                  <FigmaIcon size={14} />
                </button>
                <button className="tile-icon" onClick={() => setExpanded({ eye: false })} title="Open preview" aria-label="Open preview">
                  <Maximize2 size={14} />
                </button>
              </div>
            </div>

            {list.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="tile-arrow left-3" aria-label="Previous variation">
                  <ChevronLeft size={17} />
                </button>
                <button onClick={() => go(1)} className="tile-arrow right-3" aria-label="Next variation">
                  <ChevronRight size={17} />
                </button>
              </>
            )}
          </div>

          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" inert={!showCode}>
            <CodeBlock
              fill
              code={codeFor(v)}
              label={`${lang} · ${v.label}`}
              actions={
                <button className="flex items-center gap-1.5 rounded px-2 py-1 text-[11.5px] text-[#d4d4cf] hover:bg-[#2b2b28]" onClick={() => setShowCode(false)}>
                  <Eye size={12} /> Preview
                </button>
              }
            />
          </div>
        </div>
      </div>

      <footer className="flex items-start gap-3 px-1 pb-1 pt-3.5">
        <button className="min-w-0 flex-1 text-left" onClick={() => setExpanded({ eye: false })}>
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">{item.name}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted">
            {i === 0 && !flow && <Crown size={12} className="shrink-0 text-[#e2b33c]" aria-label="Best variation" />}
            <span className="truncate">{v.label}</span>
          </p>
        </button>
        <div className="flex shrink-0 items-center gap-2 pt-1">
          {list.length > 1 && (
            <div className="flex items-center gap-1">
              {list.map((x, k) => (
                <button key={x.id} onClick={() => setIdx(k)} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-4 bg-ink' : 'w-1.5 bg-[#3b4344] hover:bg-muted'}`} aria-label={`Variation ${k + 1}: ${x.label}`} />
              ))}
            </div>
          )}
          <button
            className="ml-1 inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-muted opacity-0 transition-opacity hover:bg-hover hover:text-ink group-hover/tile:opacity-100 focus-visible:opacity-100"
            onClick={copyCode}
            title={`Copy ${lang}`}
          >
            <Code size={13} /> Copy
          </button>
        </div>
      </footer>

      {expanded && (
        <PreviewDialog
          flow={flow}
          item={item}
          list={list}
          index={i}
          platform={v.platform}
          context={context}
          initialEye={expanded.eye}
          onIndex={setIdx}
          onContext={setContext}
          onMakeBest={(k) => makeBest(list[k])}
          onEdit={() => {
            setExpanded(null);
            setEditing(true);
          }}
          onClose={() => setExpanded(null)}
        />
      )}

      {editing && (
        <SpecEditor
          variation={v}
          onClose={() => setEditing(false)}
          onSave={(nv) => {
            onChange({ ...item, variations: item.variations.map((x) => (x.id === v.id ? nv : x)) });
            setEditing(false);
            toast('Variation saved');
          }}
          onSaveAsNew={(nv) => {
            const fresh = { ...nv, id: `${item.id}-${v.platform}-${Date.now().toString(36)}` };
            onChange({ ...item, variations: withPlatformOrder(item, v.platform, [...list.filter((x) => x.platform === v.platform), fresh]) });
            setIdx(list.length);
            setEditing(false);
            toast('Added as a new variation');
          }}
          onDelete={() => {
            if (!confirm(`Delete “${v.label}”?`)) return;
            onChange({ ...item, variations: item.variations.filter((x) => x.id !== v.id) });
            setIdx(0);
            setEditing(false);
            toast('Variation deleted');
          }}
        />
      )}
    </article>
  );
}
