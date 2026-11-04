import { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Copy, Download, Moon, MonitorSmartphone, Sparkles, X } from 'lucide-react';
import { fitBox, type EditorCtx } from './actions';
import { Draft, absBox, duplicate, normalize, setProps } from './doc';
import { exportCode, makeDark } from './designtools';
import { download, exportNode } from './exporter';
import { NodeView } from './render';
import { lint } from './spacing';
import { Section } from './ui';
import type { BNode, BoardDoc } from './types';

export type ToolId = 'breakpoints' | 'code' | 'critique';

/** Open a tool dialog from anywhere (panel buttons, ⌘K, the context menu). */
export const openTool = (tool: ToolId, id: string) => window.dispatchEvent(new CustomEvent('board:tool', { detail: { tool, id } }));

export function runDark(ctx: EditorCtx, ids: string[]) {
  const frames = ids.filter((i) => ctx.store.docRef.current.nodes[i]);
  if (!frames.length) return;
  const made = ctx.store.edit((d) => makeDark(d, frames));
  ctx.store.setSelection(made);
  const issues = lint(ctx.store.docRef.current, ctx.store.pageRef.current).filter((i) => i.kind === 'contrast' && made.some((m) => i.id === m || ctx.store.docRef.current.nodes[i.id] && isInside(ctx.store.docRef.current, i.id, m)));
  setTimeout(() => fitBox(ctx, absBox(ctx.store.docRef.current, made[0]), 1), 0);
  ctx.toast(issues.length ? `Dark version made — ${issues.length} contrast issue${issues.length === 1 ? '' : 's'} in Check` : 'Dark version made — contrast passes');
}

function isInside(doc: BoardDoc, id: string, root: string) {
  let cur = doc.nodes[id];
  while (cur) {
    if (cur.id === root) return true;
    cur = doc.nodes[cur.parent];
  }
  return false;
}

/** Design-panel section for a selected frame. */
export function ToolsSection({ ctx, n }: { ctx: EditorCtx; n: BNode }) {
  const b = (icon: React.ReactNode, label: string, run: () => void, title: string) => (
    <button className="flex h-8 items-center gap-2 rounded-[5px] bg-[#383838] px-2 text-left text-[11px] text-white hover:bg-[#444]" onClick={run} title={title}>
      {icon}
      {label}
    </button>
  );
  return (
    <Section title="Tools">
      <div className="grid grid-cols-2 gap-1.5">
        {b(<Moon size={13} />, 'Dark version', () => runDark(ctx, ctx.store.selRef.current), 'Make a dark copy beside it, with colours mapped and contrast checked')}
        {b(<MonitorSmartphone size={13} />, 'Breakpoints', () => openTool('breakpoints', n.id), 'Preview this frame at phone, tablet and desktop widths')}
        {b(<Code2 size={13} />, 'Export code', () => openTool('code', n.id), 'HTML/CSS and React from this frame')}
        {b(<Sparkles size={13} />, 'Critique', () => openTool('critique', n.id), 'Send this frame to your Studio team for a critique')}
      </div>
    </Section>
  );
}

/** Mounted once in the editor: renders whichever tool dialog is open. */
export function ToolsHost({ ctx }: { ctx: EditorCtx }) {
  const [open, setOpen] = useState<{ tool: ToolId; id: string } | null>(null);
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent).detail);
    window.addEventListener('board:tool', on);
    return () => window.removeEventListener('board:tool', on);
  }, []);
  if (!open || !ctx.store.doc.nodes[open.id]) return null;
  const close = () => setOpen(null);
  if (open.tool === 'breakpoints') return <Breakpoints ctx={ctx} id={open.id} close={close} />;
  if (open.tool === 'code') return <CodeExport ctx={ctx} id={open.id} close={close} />;
  return <Critique ctx={ctx} id={open.id} close={close} />;
}

function Modal({ title, close, children, wide }: { title: React.ReactNode; close: () => void; children: React.ReactNode; wide?: boolean }) {
  // one listener for the dialog's lifetime: re-adding it on every render would drop the keypress
  // that caused the render (the browser skips listeners removed mid-dispatch)
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        closeRef.current();
      }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, []);
  return (
    <div data-board-modal className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-6" onPointerDown={close}>
      <div className={`flex max-h-full w-full flex-col overflow-hidden rounded-xl bg-[#1E1E1E] text-white shadow-2xl ring-1 ring-black/40 ${wide ? 'h-full max-w-[1500px]' : 'max-w-[520px]'}`} onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-[#383838] px-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 text-[13px] font-semibold">{title}</div>
          <button className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" onClick={close} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- breakpoints ---------- */

const PRESET_WIDTHS = [
  { label: 'Phone', w: 375 },
  { label: 'Tablet', w: 768 },
  { label: 'Laptop', w: 1280 },
  { label: 'Desktop', w: 1440 },
];

/** The frame re-laid out at another width: auto layout reflows, Fill children stretch. */
function atWidth(doc: BoardDoc, id: string, w: number): BoardDoc {
  const d = new Draft(doc);
  const n = d.mut(id);
  n.w = w;
  n.sizeH = 'FIXED';
  n.x = 0;
  n.y = 0;
  normalize(d);
  return d.doc;
}

function Breakpoints({ ctx, id, close }: { ctx: EditorCtx; id: string; close: () => void }) {
  const doc = ctx.store.doc;
  const n = doc.nodes[id];
  const [widths, setWidths] = useState(() => PRESET_WIDTHS.filter((p) => p.w !== Math.round(n.w)).slice(0, 3).map((p) => p.w));
  const [custom, setCustom] = useState('');
  const versions = useMemo(() => widths.map((w) => ({ w, doc: atWidth(doc, id, w) })), [doc, id, widths]);
  const freeform = n.layout === 'NONE';
  const colH = window.innerHeight - 200;
  const create = () => {
    const ids = ctx.store.edit((d) => {
      let x = n.x + n.w + 80;
      return widths.map((w) => {
        const [c] = duplicate(d, [id], { x: 0, y: 0 });
        setProps(d, c, { x, y: n.y, w, sizeH: 'FIXED', name: `${n.name} · ${w}` });
        x += w + 80;
        return c;
      });
    });
    ctx.store.setSelection(ids);
    close();
    ctx.toast(`${ids.length} frames added beside “${n.name}”`);
  };
  return (
    <Modal
      wide
      close={close}
      title={
        <>
          <MonitorSmartphone size={15} /> Breakpoints · {n.name}
          <div className="ml-4 flex items-center gap-1 font-normal">
            {PRESET_WIDTHS.map((p) => (
              <button key={p.w} className="h-7 rounded-md px-2 text-[11.5px]" style={{ background: widths.includes(p.w) ? '#0D99FF' : '#2c2c2c' }} onClick={() => setWidths((ws) => (ws.includes(p.w) ? ws.filter((x) => x !== p.w) : [...ws, p.w].sort((a, b) => a - b)))}>
                {p.label} {p.w}
              </button>
            ))}
            <input
              className="h-7 w-20 rounded-md bg-[#2c2c2c] px-2 text-[11.5px] outline-none"
              placeholder="Custom"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                const v = parseInt(custom);
                if (e.key === 'Enter' && v > 50) {
                  setWidths((ws) => [...new Set([...ws, v])].sort((a, b) => a - b));
                  setCustom('');
                }
              }}
            />
          </div>
          <button className="ml-auto h-8 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium" onClick={create}>
            Create these frames
          </button>
        </>
      }
    >
      {freeform && <div className="border-b border-[#383838] bg-[#3a2e10] px-4 py-2 text-[12px] text-[#FBC56B]">This frame is freeform, so its contents keep their positions. Add auto layout (⇧A) to see them reflow.</div>}
      <div className="flex min-h-0 flex-1 gap-6 overflow-auto p-6">
        {[{ w: n.w, doc }, ...versions].map((v, i) => {
          const node = v.doc.nodes[id];
          const k = Math.min(1, colH / Math.max(1, node.h), (i === 0 ? 420 : 640) / Math.max(1, node.w));
          return (
            <div key={`${v.w}-${i}`} className="shrink-0">
              <div className="mb-2 text-[11.5px] text-[#b3b3b3]">
                {i === 0 ? 'Now · ' : ''}
                {Math.round(node.w)} × {Math.round(node.h)}
              </div>
              <div className="relative overflow-hidden rounded-md ring-1 ring-[#383838]" style={{ width: node.w * k, height: node.h * k }}>
                <div style={{ transform: `scale(${k})`, transformOrigin: '0 0', width: node.w, height: node.h, position: 'absolute' }}>
                  <NodeView id={id} doc={v.doc} root />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

/* ---------- code ---------- */

function CodeExport({ ctx, id, close }: { ctx: EditorCtx; id: string; close: () => void }) {
  const doc = ctx.store.doc;
  const n = doc.nodes[id];
  const code = useMemo(() => exportCode(doc, id), [doc, id]);
  const [tab, setTab] = useState<'html' | 'react' | 'preview'>('preview');
  const text = tab === 'react' ? code.jsx : code.html;
  const fileBase = n.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'frame';
  return (
    <Modal
      wide
      close={close}
      title={
        <>
          <Code2 size={15} /> Export code · {n.name}
          <div className="ml-4 flex rounded-md bg-[#2c2c2c] p-0.5 font-normal">
            {(['preview', 'html', 'react'] as const).map((t) => (
              <button key={t} className="h-7 rounded px-3 text-[12px]" style={{ background: tab === t ? '#444' : undefined }} onClick={() => setTab(t)}>
                {t === 'html' ? 'HTML + CSS' : t === 'react' ? 'React' : 'Preview'}
              </button>
            ))}
          </div>
          {tab !== 'preview' && (
            <div className="ml-auto flex gap-1.5 font-normal">
              <button
                className="flex h-8 items-center gap-1.5 rounded-md bg-[#2c2c2c] px-3 text-[12px] hover:bg-[#383838]"
                onClick={() => {
                  void navigator.clipboard.writeText(text);
                  ctx.toast('Code copied');
                }}
              >
                <Copy size={13} /> Copy
              </button>
              <button className="flex h-8 items-center gap-1.5 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium" onClick={() => download(new Blob([text], { type: 'text/plain' }), tab === 'react' ? `${fileBase}.tsx` : `${fileBase}.html`)}>
                <Download size={13} /> Download
              </button>
            </div>
          )}
        </>
      }
    >
      {tab === 'preview' ? (
        <div className="min-h-0 flex-1 bg-[#F5F5F5] p-6">
          <iframe title="Exported HTML preview" className="h-full w-full rounded-md bg-white ring-1 ring-black/10" srcDoc={`<!doctype html><meta charset="utf-8"><body style="margin:0;padding:24px;background:#f5f5f5">${code.html}</body>`} />
        </div>
      ) : (
        <pre className="min-h-0 flex-1 overflow-auto bg-[#141414] p-5 font-mono text-[12px] leading-relaxed text-[#d4d4d4]">{text}</pre>
      )}
      <div className="border-t border-[#383838] px-4 py-2 text-[11px] text-[#8c8c8c]">Auto layout becomes flexbox, grids become CSS grid, freeform layers are absolutely positioned. The preview renders the exported HTML itself.</div>
    </Modal>
  );
}

/* ---------- critique ---------- */

function Critique({ ctx, id, close }: { ctx: EditorCtx; id: string; close: () => void }) {
  const doc = ctx.store.doc;
  const n = doc.nodes[id];
  const [focus, setFocus] = useState('');
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<string | null>(null);
  const send = async () => {
    setBusy(true);
    try {
      const blob = await exportNode(ctx.store.docRef.current, id, 'PNG', 2);
      const image = await new Promise<string>((ok) => {
        const r = new FileReader();
        r.onload = () => ok(String(r.result));
        r.readAsDataURL(blob);
      });
      const { newProject } = await import('../studio/helpers');
      const { api } = await import('../lib/api');
      const p = newProject({
        title: `Critique · ${n.name}`,
        requestType: 'critique',
        inputKind: 'prd',
        request: `Critique this design: what works, what doesn’t and why, and propose a better version.${focus.trim() ? `\n\nFocus on: ${focus.trim()}` : ''}`,
        existingScreen: { image, note: `From Board — ${doc.name} / ${n.name} (${Math.round(n.w)}×${Math.round(n.h)})` },
      });
      await api.saveProject(p);
      setMade(p.id);
    } catch (e) {
      ctx.toast(`Couldn’t send it: ${(e as Error).message}`);
    }
    setBusy(false);
  };
  return (
    <Modal
      close={close}
      title={
        <>
          <Sparkles size={15} /> Critique “{n.name}”
        </>
      }
    >
      <div className="flex flex-col gap-3 p-5 text-[12.5px] leading-relaxed text-[#d4d4d4]">
        {made ? (
          <>
            <div>The frame is in Studio as a critique project, and the team’s critique is queued. Run the Studio engine in Claude Code to have the specialists write it.</div>
            <div className="flex justify-end gap-2">
              <button className="h-8 rounded-md bg-[#2c2c2c] px-3 text-[12px]" onClick={close}>
                Stay here
              </button>
              <button
                className="h-8 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium"
                onClick={async () => {
                  await ctx.store.flush();
                  window.location.hash = `/studio/${made}`;
                }}
              >
                Open in Studio
              </button>
            </div>
          </>
        ) : (
          <>
            <div>Your Studio specialists (requirements, research, UX, visual, accessibility…) review this frame and propose a better version. It goes to Studio as a critique project with a 2× image of the frame.</div>
            <textarea className="min-h-[80px] w-full resize-none rounded-md bg-[#2c2c2c] p-2.5 text-[12.5px] text-white outline-none focus:ring-1 focus:ring-[#0D99FF]" placeholder="Anything they should focus on? (optional) e.g. the hierarchy of the price block" value={focus} onChange={(e) => setFocus(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
            <div className="flex justify-end gap-2">
              <button className="h-8 rounded-md bg-[#2c2c2c] px-3 text-[12px]" onClick={close}>
                Cancel
              </button>
              <button className="h-8 rounded-md bg-[#0D99FF] px-3 text-[12px] font-medium disabled:opacity-50" disabled={busy} onClick={() => void send()}>
                {busy ? 'Sending…' : 'Send to Studio'}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
