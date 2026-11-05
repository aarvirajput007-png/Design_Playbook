/** Figma's Export section: settings rows kept on the layer (scale or fixed size, format, advanced options),
 *  the Export button that writes the files, and the Preview disclosure. */
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Ellipsis } from 'lucide-react';
import { runAction, type EditorCtx } from './actions';
import { defaultSuffix, downloadAll, exportWith } from './exporter';
import { Floating, PMenu } from './ProtoControls';
import { AddBtn, C, IconBtn, RemoveBtn, Section } from './ui';
import type { BNode, ExportSetting } from './types';

const SCALES = [0.5, 0.75, 1, 1.5, 2, 3, 4];
/** a new row takes the next scale not yet used (1x, 2x, 3x, 4x, then the rest) */
const NEXT_SCALES = [1, 2, 3, 4, 0.5, 0.75, 1.5];
const FORMATS: { value: ExportSetting['format']; label: string }[] = [
  { value: 'PNG', label: 'PNG' },
  { value: 'JPG', label: 'JPEG' },
  { value: 'SVG', label: 'SVG' },
  { value: 'PDF', label: 'PDF' },
];

export const scaleLabel = (r: ExportSetting) => (r.constraint ? `${r.constraint.value}${r.constraint.type === 'WIDTH' ? 'w' : 'h'}` : `${r.scale}x`);
/** "2", "2x", "0.5x", "512w", "800 h" → a scale or a fixed size; null when it doesn't read */
export function parseScale(raw: string): Pick<ExportSetting, 'scale' | 'constraint'> | null {
  const m = raw.trim().toLowerCase().match(/^(\d*\.?\d+)\s*(x|w|h)?$/);
  if (!m) return null;
  const v = parseFloat(m[1]);
  if (!(v > 0)) return null;
  if (m[2] === 'w') return { scale: 1, constraint: { type: 'WIDTH', value: Math.round(v) } };
  if (m[2] === 'h') return { scale: 1, constraint: { type: 'HEIGHT', value: Math.round(v) } };
  return { scale: Math.min(4, Math.max(0.01, v)), constraint: undefined };
}

function ScaleCombo({ row, disabled, onChange }: { row: ExportSetting; disabled: boolean; onChange: (p: Pick<ExportSetting, 'scale' | 'constraint'>) => void }) {
  const [text, setText] = useState(scaleLabel(row));
  const [menu, setMenu] = useState<DOMRect | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setText(scaleLabel(row)), [row.scale, row.constraint?.type, row.constraint?.value]); // eslint-disable-line react-hooks/exhaustive-deps
  const commit = () => {
    const p = parseScale(text);
    if (p) onChange(p);
    else setText(scaleLabel(row));
  };
  const items: { label: string; p: Pick<ExportSetting, 'scale' | 'constraint'> }[] = [
    ...SCALES.map((s) => ({ label: `${s}x`, p: { scale: s, constraint: undefined } })),
    { label: '512w', p: { scale: 1, constraint: { type: 'WIDTH' as const, value: 512 } } },
    { label: '512h', p: { scale: 1, constraint: { type: 'HEIGHT' as const, value: 512 } } },
  ];
  const cur = scaleLabel(row);
  return (
    <div ref={box} data-export-scale className={`flex h-7 min-w-0 flex-1 items-center rounded-[5px] border border-transparent ${disabled ? 'opacity-40' : 'hover:border-[#4a4a4a]'}`} style={{ background: C.field, borderColor: menu ? C.blue : undefined }}>
      <input
        aria-label="Export scale"
        disabled={disabled}
        className="h-full min-w-0 flex-1 bg-transparent pl-2 text-[11px] text-white outline-none"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') (commit(), e.currentTarget.blur());
          if (e.key === 'Escape') (setText(scaleLabel(row)), e.currentTarget.blur());
        }}
      />
      <button type="button" aria-label="Export scale presets" disabled={disabled} className="grid h-full w-5 shrink-0 place-items-center text-[#b3b3b3] hover:text-white" onClick={() => setMenu(menu ? null : box.current!.getBoundingClientRect())}>
        <ChevronDown size={11} />
      </button>
      {menu && (
        <Floating anchor={menu} close={() => setMenu(null)} width={80} label="export-scale">
          <div data-pmenu="export-scale" className="py-1.5">
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitemradio"
                aria-checked={it.label === cur}
                className="mx-1.5 flex h-6 w-[calc(100%-12px)] items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left hover:bg-[#0d99ff] hover:text-white"
                onClick={() => (setMenu(null), onChange(it.p))}
              >
                <span className="grid w-3 shrink-0 place-items-center">{it.label === cur && <Check size={11} />}</span>
                {it.label}
              </button>
            ))}
          </div>
        </Floating>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[100px_1fr] items-center gap-2 px-4">
      <span className="text-[11px] text-[#9a9a9a]">{label}</span>
      {children}
    </div>
  );
}

function Check2({ checked, label, onChange }: { checked: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <label className="flex h-7 cursor-pointer items-center gap-2 px-4 text-[11px] text-[#e6e6e6]">
      <input type="checkbox" className="size-3.5 accent-[#0d99ff]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Figma's export settings dialog (the ••• on a row): only the options the format has. */
function Advanced({ row, anchor, close, set }: { row: ExportSetting; anchor: DOMRect; close: () => void; set: (p: Partial<ExportSetting>) => void }) {
  const f = row.format;
  const raster = f !== 'SVG';
  return (
    <Floating anchor={anchor} close={close} width={240} side="left" title="Export" label="export-advanced">
      <div data-export-advanced={f} className="flex flex-col gap-2 py-3">
        <Row label="Suffix">
          <input
            aria-label="Suffix"
            className="h-7 min-w-0 rounded-[5px] border border-transparent px-2 text-[11px] text-white outline-none placeholder:text-[#7a7a7a] focus:border-[#0d99ff]"
            style={{ background: C.field }}
            placeholder={defaultSuffix(row) || 'None'}
            defaultValue={row.suffix ?? ''}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
            onBlur={(e) => {
              const v = e.currentTarget.value;
              if (v !== (row.suffix ?? '')) set({ suffix: v || undefined });
            }}
          />
        </Row>
        <Row label="Color profile">
          <PMenu
            name="export-profile"
            value={row.profile ?? 'SRGB'}
            width={190}
            groups={[
              {
                items: [
                  { value: 'SRGB', label: 'sRGB' },
                  { value: 'DISPLAY_P3', label: 'Display P3' },
                  { value: 'FILE', label: 'sRGB (same as file)' },
                ],
              },
            ]}
            onPick={(v) => set({ profile: v === 'SRGB' ? undefined : v })}
          />
        </Row>
        {(f === 'JPG' || f === 'PDF') && (
          <Row label="Quality">
            <PMenu
              name="export-quality"
              value={row.quality ?? 'HIGH'}
              width={120}
              groups={[{ items: [{ value: 'LOW', label: 'Low' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'HIGH', label: 'High' }] }]}
              onPick={(v) => set({ quality: v === 'HIGH' ? undefined : v })}
            />
          </Row>
        )}
        {raster && (
          <Row label="Image resampling">
            <PMenu
              name="export-resampling"
              value={row.resampling ?? 'DETAILED'}
              width={120}
              groups={[{ items: [{ value: 'DETAILED', label: 'Detailed' }, { value: 'BASIC', label: 'Basic' }] }]}
              onPick={(v) => set({ resampling: v === 'DETAILED' ? undefined : v })}
            />
          </Row>
        )}
        {f !== 'PDF' && <Check2 label="Ignore overlapping layers" checked={row.ignoreOverlap !== false} onChange={(v) => set({ ignoreOverlap: v ? undefined : false })} />}
        {f === 'SVG' && <Check2 label="Outline text" checked={!!row.outlineText} onChange={(v) => set({ outlineText: v || undefined })} />}
        {f === 'SVG' && <Check2 label={'Include "id" attribute'} checked={!!row.includeId} onChange={(v) => set({ includeId: v || undefined })} />}
      </div>
    </Floating>
  );
}

function Preview({ ctx, node, row }: { ctx: EditorCtx; node: BNode; row: ExportSetting | undefined }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const live = ctx.store.doc.nodes[node.id];
  useEffect(() => {
    if (!open) return;
    let gone = false;
    let made: string | null = null;
    const t = setTimeout(async () => {
      try {
        const r: ExportSetting = { scale: 1, format: 'PNG', ignoreOverlap: row?.ignoreOverlap };
        const { blob } = await exportWith(ctx.store.docRef.current, node.id, r);
        if (gone) return;
        made = URL.createObjectURL(blob);
        setUrl(made);
      } catch {
        if (!gone) setUrl(null);
      }
    }, 120);
    return () => {
      gone = true;
      clearTimeout(t);
      if (made) URL.revokeObjectURL(made);
    };
  }, [open, live, row?.ignoreOverlap]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <button type="button" data-export-preview className="-ml-1 flex h-6 items-center gap-1 text-[11px] text-[#e6e6e6]" onClick={() => setOpen(!open)}>
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />} Preview
      </button>
      {open && (
        <div className="mt-1 grid min-h-[80px] place-items-center rounded-[5px] p-2" style={{ background: '#3a3a3a' }}>
          {url ? <img data-export-preview-img src={url} alt="" className="max-h-[200px] max-w-full object-contain" /> : <span className="text-[11px] text-[#8c8c8c]">Rendering…</span>}
        </div>
      )}
    </div>
  );
}

export function ExportSection({ ctx, nodes }: { ctx: EditorCtx; nodes: BNode[] }) {
  // export settings live on the layers (undo, save and reload keep them); with several layers selected the
  // rows show when they agree, and an edit applies to all of them
  const first = JSON.stringify(nodes[0]?.exports ?? []);
  const same = nodes.every((n) => JSON.stringify(n.exports ?? []) === first);
  const rows: ExportSetting[] = same ? (nodes[0]?.exports ?? []) : [];
  const [adv, setAdv] = useState<{ i: number; at: DOMRect } | null>(null);
  const setRows = (f: (r: ExportSetting[]) => ExportSetting[]) =>
    ctx.store.edit((d) => {
      for (const n of nodes) {
        const next = f(same ? rows : []);
        d.mut(n.id).exports = next.length ? next : undefined;
      }
    });
  const setRow = (i: number, p: Partial<ExportSetting>) =>
    setRows((rs) =>
      rs.map((x, j) => {
        if (j !== i) return x;
        const out: ExportSetting = { ...x, ...p };
        for (const k of Object.keys(out) as (keyof ExportSetting)[]) if (out[k] === undefined) delete out[k];
        return out;
      }),
    );
  const addRow = () => setRows((r) => [...r, { scale: NEXT_SCALES.find((v) => !r.some((x) => x.scale === v && !x.constraint)) ?? 1, format: 'PNG' }]);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    const list: ExportSetting[] = rows.length ? rows : [{ scale: 1, format: 'PNG' }];
    setBusy(true);
    const files: { blob: Blob; name: string }[] = [];
    for (const n of nodes)
      for (const r of list) {
        try {
          files.push(await exportWith(ctx.store.docRef.current, n.id, r));
        } catch (err) {
          ctx.toast((err as Error).message);
        }
      }
    // more than one file comes as one zip (named after the layer, or the file when several layers export)
    await downloadAll(files, nodes.length === 1 ? nodes[0].name : ctx.store.docRef.current.name || 'Export');
    setBusy(false);
    if (files.length > 1) ctx.toast(`Exported ${files.length} files`);
  };
  const vector = (r: ExportSetting) => r.format === 'SVG' || r.format === 'PDF';
  return (
    <Section title="Export" onAdd={rows.length ? undefined : addRow} actions={<AddBtn title="Add export setting" onClick={addRow} />}>
      {rows.map((r, i) => (
        <div key={i} data-export-row={i} className="flex items-center gap-1">
          <ScaleCombo row={r} disabled={vector(r)} onChange={(p) => setRow(i, p)} />
          <div className="min-w-0 flex-1">
            <PMenu name={`export-format-${i}`} value={r.format} width={110} groups={[{ items: FORMATS }]} onPick={(v) => setRow(i, { format: v })} />
          </div>
          <IconBtn title="Export settings" active={adv?.i === i} onClick={() => setAdv(adv?.i === i ? null : { i, at: (document.querySelector(`[data-export-row="${i}"]`) as HTMLElement).getBoundingClientRect() })}>
            <Ellipsis size={14} />
          </IconBtn>
          <RemoveBtn title="Remove export setting" onClick={() => (setAdv(null), setRows((rs) => rs.filter((_, j) => j !== i)))} />
        </div>
      ))}
      {adv && rows[adv.i] && <Advanced row={rows[adv.i]} anchor={adv.at} close={() => setAdv(null)} set={(p) => setRow(adv.i, p)} />}
      {rows.length > 0 && (
        <button className="h-7 truncate rounded-[5px] border px-2 text-[11px] text-white hover:bg-[#3a3a3a] disabled:opacity-50" style={{ borderColor: C.line }} disabled={busy} onClick={run}>
          Export {nodes.length === 1 ? nodes[0].name : `${nodes.length} layers`}
        </button>
      )}
      {rows.length > 0 && nodes.length === 1 && <Preview ctx={ctx} node={nodes[0]} row={rows[0]} />}
      {nodes[0]?.type !== 'SLICE' && (
        <button className="h-7 rounded-[5px] border text-[11px] hover:bg-[#3a3a3a]" style={{ borderColor: C.purple, color: '#d6bcff' }} onClick={() => runAction(ctx, 'edit.copyFigma')}>
          Copy for Figma (auto layout)
        </button>
      )}
    </Section>
  );
}
