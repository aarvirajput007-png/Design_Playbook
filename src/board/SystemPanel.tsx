import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Search, Unlink, X } from 'lucide-react';
import type { EditorCtx } from './actions';
import { setProps, uid } from './doc';
import { ALL_KITS, installKit, type TextStyle } from './system';
import type { Kit } from '../styles/kits';
import type { BoardDoc } from './types';

/* ---------- fonts the file uses load on demand ---------- */

function loadFonts(families: string[]) {
  for (const f of families) {
    if (!f || /system-ui|Helvetica|Arial|Georgia|Times/.test(f)) continue;
    const key = `board-font-${f}`;
    if (document.getElementById(key)) continue;
    const l = document.createElement('link');
    l.id = key;
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}:wght@300;400;500;600;700;800&display=swap`;
    document.head.appendChild(l);
  }
}

export function useSystemFonts(doc: BoardDoc) {
  const families = useMemo(() => {
    const fromStyles = (doc.system?.text ?? []).map((t) => t.fontFamily);
    const fromVars = (doc.variables?.vars ?? []).filter((v) => v.type === 'STRING' && v.scopes.includes('FONT_FAMILY')).flatMap((v) => Object.values(v.values).filter((x): x is string => typeof x === 'string'));
    return [...new Set([...fromStyles, ...fromVars])];
  }, [doc.system, doc.variables]);
  useEffect(() => loadFonts(families), [families]);
}

/* ---------- applying styles ---------- */

export function applyTextStyle(ctx: EditorCtx, t: TextStyle | null) {
  const st = ctx.store;
  const ids = st.selRef.current.filter((i) => st.docRef.current.nodes[i]?.type === 'TEXT');
  if (!ids.length) return ctx.toast('Select a text layer first');
  st.edit((d) => ids.forEach((i) => setProps(d, i, t ? { textStyle: t.id, fontFamily: t.fontFamily, fontSize: t.fontSize, fontWeight: t.fontWeight, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, textCase: t.textCase ?? 'NONE' } : { textStyle: undefined })));
}

/* ---------- popover shell ---------- */

/* Escape closes the topmost floating panel only (a picker opened from a dialog closes before the dialog), and
   it is taken before anything else sees it: not the focused search field, not the canvas (which would otherwise
   also clear the selection) */
const escStack: { current: () => void }[] = [];
export function useEscape(close: () => void) {
  const ref = useRef(close);
  ref.current = close;
  useEffect(() => {
    const me = { current: () => ref.current() };
    escStack.push(me);
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || escStack[escStack.length - 1] !== me) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      me.current();
    };
    window.addEventListener('keydown', k, true);
    return () => {
      window.removeEventListener('keydown', k, true);
      const i = escStack.indexOf(me);
      if (i >= 0) escStack.splice(i, 1);
    };
  }, []);
}

export function Popover({ title, close, children, anchor, actions, width = 300, placeholder = 'Search', toolbar, height }: { title: string; close: () => void; children: ReactNode | ((q: string) => ReactNode); anchor: { x: number; y: number }; actions?: ReactNode; width?: number; placeholder?: string; /** a row under the search (Figma: source selector + settings) */ toolbar?: ReactNode; height?: number }) {
  const [q, setQ] = useState('');
  useEscape(close);
  const left = Math.max(8, Math.min(anchor.x - width, window.innerWidth - width - 20));
  const top = Math.max(8, Math.min(anchor.y - 40, window.innerHeight - (height ?? 500)));
  return (
    <>
      <div className="fixed inset-0 z-[70]" onPointerDown={close} />
      <div data-board-popover role="dialog" aria-label={title} className="fixed z-[71] flex max-h-[480px] flex-col overflow-hidden rounded-xl bg-[#2C2C2C] text-white shadow-2xl ring-1 ring-black/50" style={{ left, top, width, height, maxHeight: height }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex h-12 shrink-0 items-center gap-1 border-b border-[#3a3a3a] px-4">
          <span className="text-[13px] font-semibold">{title}</span>
          <div className="ml-auto flex items-center gap-0.5">
            {actions}
            <button className="grid size-7 place-items-center rounded-md hover:bg-[#3a3a3a]" onClick={close} aria-label="Close">
              <X size={15} />
            </button>
          </div>
        </div>
        <label className="flex h-10 shrink-0 items-center gap-2 border-b border-[#3a3a3a] px-4">
          <Search size={14} className="text-[#9a9a9a]" />
          <input autoFocus className="w-full bg-transparent text-[12.5px] outline-none placeholder:text-[#8c8c8c]" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
        </label>
        {toolbar}
        <div className="min-h-0 flex-1 overflow-y-auto py-1">{typeof children === 'function' ? children(q) : children}</div>
      </div>
    </>
  );
}

export function TextStylePicker({ ctx, anchor, close, current }: { ctx: EditorCtx; anchor: { x: number; y: number }; close: () => void; current?: string }) {
  const sys = ctx.store.doc.system;
  return (
    <Popover title="Text styles" close={close} anchor={anchor}>
      {(q: string) => {
        if (!sys) return <NoStyles ctx={ctx} close={close} />;
        const list = sys.text.filter((t) => !q || `${t.group} ${t.name}`.toLowerCase().includes(q.toLowerCase()));
        const groups = [...new Set(list.map((t) => t.group))];
        return (
          <>
            {current && (
              <button className="flex h-9 w-full items-center gap-2.5 px-4 text-left text-[12.5px] text-[#b3b3b3] hover:bg-[#383838]" onClick={() => (applyTextStyle(ctx, null), close())}>
                <Unlink size={14} /> Detach style
              </button>
            )}
            {groups.map((g) => (
              <div key={g}>
                <div className="px-4 pb-1 pt-2.5 text-[12px] text-[#b3b3b3]">{g}</div>
                {list
                  .filter((t) => t.group === g)
                  .map((t) => (
                    <button key={t.id} className="flex h-10 w-full items-center gap-3 px-4 text-left hover:bg-[#383838]" style={{ background: current === t.id ? '#3a3f4a' : undefined }} onClick={() => (applyTextStyle(ctx, t), close())}>
                      <span className="w-6 text-[17px] leading-none" style={{ fontFamily: t.fontFamily, fontWeight: t.fontWeight, textTransform: t.textCase === 'UPPER' ? 'uppercase' : undefined }}>
                        Ag
                      </span>
                      <span className="text-[12.5px]">
                        {t.name} <span className="text-[#9a9a9a]">· {t.fontSize}/{t.lineHeight}</span>
                      </span>
                      {current === t.id && <Check size={13} className="ml-auto text-[#0D99FF]" />}
                    </button>
                  ))}
              </div>
            ))}
          </>
        );
      }}
    </Popover>
  );
}

export function EffectPicker({ ctx, anchor, close, current }: { ctx: EditorCtx; anchor: { x: number; y: number }; close: () => void; current?: string }) {
  const sys = ctx.store.doc.system;
  return (
    <Popover title="Effect styles" close={close} anchor={anchor}>
      {(q: string) => {
        if (!sys) return <NoStyles ctx={ctx} close={close} />;
        return sys.effects
          .filter((e) => !q || e.name.toLowerCase().includes(q.toLowerCase()))
          .map((e) => (
            <button
              key={e.id}
              className="flex h-10 w-full items-center gap-3 px-4 text-left text-[12.5px] hover:bg-[#383838]"
              style={{ background: current === e.id ? '#3a3f4a' : undefined }}
              onClick={() => {
                ctx.store.edit((d) => ctx.store.selRef.current.forEach((i) => setProps(d, i, { effectStyle: e.id, effects: e.effects.map((x) => ({ ...x, id: uid() })) })));
                close();
              }}
            >
              <span className="size-5 rounded-[5px] bg-white" style={{ boxShadow: e.effects.map((x) => `${x.x}px ${x.y}px ${x.blur}px ${x.spread}px rgba(0,0,0,${Math.min(0.6, x.opacity * 2)})`).join(', ') }} />
              {e.name}
            </button>
          ));
      }}
    </Popover>
  );
}

function NoStyles({ ctx, close }: { ctx: EditorCtx; close: () => void }) {
  return (
    <div className="px-4 py-3 text-[12px] leading-relaxed text-[#b3b3b3]">
      No local styles yet. Start from a kit in Variables — it sets up variables plus text and effect styles that use them.
      <button
        className="mt-3 block h-8 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium text-white"
        onClick={() => {
          close();
          window.dispatchEvent(new CustomEvent('board:variables', { detail: { kits: true } }));
        }}
      >
        Open Variables
      </button>
    </div>
  );
}

/* ---------- kits ---------- */

export function KitChooser({ ctx, onDone, onCancel }: { ctx: EditorCtx; onDone: () => void; onCancel?: () => void }) {
  const st = ctx.store;
  useEffect(() => loadFonts([...new Set(ALL_KITS.flatMap((k) => [k.fonts.display.family, k.fonts.body.family]))]), []);
  const pick = (k: Kit) => {
    if (st.doc.variables?.vars.length && !confirm(`Start from “${k.name}”? Its collections (Color, Spacing, Radius, Typography, Layout, Language) replace those with the same names; your other collections stay.`)) return;
    st.edit((d) => installKit(d.doc, k));
    onDone();
    ctx.toast(`${k.name}: 7 collections, text & effect styles ready`);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center px-5 py-4">
        <div>
          <div className="text-[14px] font-semibold">Start from a kit</div>
          <div className="mt-0.5 text-[12px] text-[#9a9a9a]">Creates real variable collections — Color (Light/Dark, aliased to Primitives), Spacing, Radius, Typography, Layout (Mobile/Tablet/Desktop) and Language (English/हिन्दी) — plus text and effect styles.</div>
        </div>
        {onCancel && (
          <button className="ml-auto h-8 shrink-0 rounded-md bg-[#383838] px-3 text-[12px] hover:bg-[#444]" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(230px,1fr))] content-start gap-3 overflow-y-auto px-5 pb-6">
        {ALL_KITS.map((k) => {
          const sw = [k.colors.surface, k.colors.ink, k.colors.primary, k.colors.accent];
          return (
            <button key={k.id} className="overflow-hidden rounded-lg text-left ring-1 ring-[#3a3a3a] hover:ring-[#0D99FF]" onClick={() => pick(k)}>
              <div className="flex items-end gap-3 px-3 py-3" style={{ background: k.colors.bg, color: k.colors.ink }}>
                <span style={{ fontFamily: k.fonts.display.family, fontWeight: k.fonts.display.weight, fontSize: 26, lineHeight: 1, letterSpacing: `${k.fonts.display.tracking}em` }}>Aa</span>
                <span className="min-w-0 truncate text-[11px] opacity-80" style={{ fontFamily: k.fonts.body.family }}>
                  {k.fonts.display.family}
                </span>
                <span className="ml-auto flex shrink-0 gap-1">
                  {sw.map((c, i) => (
                    <span key={i} className="size-4 ring-1 ring-black/10" style={{ background: c, borderRadius: k.radius.sm }} />
                  ))}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-[#232323] px-3 py-2">
                <span className="text-[12px] font-medium text-white">{k.name}</span>
                <span className="truncate text-[10.5px] text-[#8c8c8c]">{k.industry}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
