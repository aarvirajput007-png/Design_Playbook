import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Copy, Info, Minus, Plus, Wand2 } from 'lucide-react';
import { FigmaIcon } from '../components/FigmaIcon';
import type { Platform } from '../types';
import { Toolbar } from '../components/Toolbar';
import { PlatformSelect, concrete, usePlatform } from '../lib/platform';
import { useToast } from '../lib/toast';
import { copyFigmaPayload, copyText } from '../lib/copy';
import { calcFigmaPayload } from '../lib/calc-figma';
import {
  BLOCKS,
  PRESETS,
  SHELL_DEFAULTS,
  SHELLS,
  calc,
  fmt,
  isWhole,
  suggestions,
  type BlockId,
  type CalcInput,
  type CalcResult,
  type ShellId,
} from '../lib/layout-calc';

function defaults(platform: Platform): CalcInput {
  const p = PRESETS[platform][0];
  const d = SHELL_DEFAULTS[platform];
  return {
    platform,
    w: p.w,
    h: p.h,
    top: p.top,
    bottom: p.bottom,
    shell: SHELLS[platform][0].id,
    sidebar: d.sidebar,
    topBar: d.topBar,
    bottomBar: d.bottomBar,
    padding: d.padding,
    gutter: d.gutter,
    columns: d.columns,
    block: 'cards',
    perRow: platform === 'web' ? 4 : 2,
    gap: platform === 'web' ? 12 : 12,
    rowHeight: platform === 'web' ? 48 : 56,
    formWidth: platform === 'web' ? 400 : 360,
  };
}

function load(platform: Platform): CalcInput {
  try {
    const raw = localStorage.getItem(`calc:${platform}`);
    if (raw) return { ...defaults(platform), ...JSON.parse(raw), platform };
  } catch {
    /* fall through to defaults */
  }
  return defaults(platform);
}

export function CalculatorPage() {
  const { platform: choice } = usePlatform();
  const platform = concrete(choice);
  const [input, setInput] = useState<CalcInput>(() => load(platform));
  const [showCols, setShowCols] = useState(true);
  const toast = useToast();

  useEffect(() => {
    setInput(load(platform));
  }, [platform]);
  useEffect(() => {
    localStorage.setItem(`calc:${input.platform}`, JSON.stringify(input));
  }, [input]);

  const r = useMemo(() => calc(input), [input]);
  const set = (patch: Partial<CalcInput>) => setInput((s) => ({ ...s, ...patch }));
  const presets = PRESETS[platform];
  const presetId = presets.find((p) => p.w === input.w && p.h === input.h)?.id ?? 'custom';
  const hasSidebar = input.shell === 'sidebar' || input.shell === 'sidebar-top';
  const hasTop = input.shell !== 'none' && input.shell !== 'sidebar';
  const hasBottom = input.shell === 'nav-tab';
  const mobile = platform !== 'web';

  const specText = buildSpec(input, r, presets.find((p) => p.id === presetId)?.name ?? 'Custom frame');

  const device: Device = (() => {
    if (presetId.startsWith('mb')) return 'laptop';
    if (presetId.startsWith('desk')) return 'monitor';
    if (presetId === 'tablet' || presetId === 'ipad11' || presetId === 'pixeltab') return 'tablet';
    if (presetId !== 'custom') return 'phone';
    if (platform === 'web') return input.w >= 1650 ? 'monitor' : input.w >= 1000 ? 'laptop' : 'tablet';
    return Math.min(input.w, input.h) >= 700 ? 'tablet' : 'phone';
  })();

  const platformName = platform === 'web' ? 'web' : platform === 'ios' ? 'iOS' : 'Android';

  return (
    <div className="flex flex-col">
      <Toolbar
        lead={
          <span className="flex items-center gap-2 truncate text-[13px] text-muted">
            <span className="font-medium text-ink">{presets.find((p) => p.id === presetId)?.name ?? 'Custom frame'}</span>
            <span className="font-mono text-[12px]">
              {input.w} × {input.h}
            </span>
            <span>· {SHELLS[platform].find((x) => x.id === input.shell)?.name}</span>
          </span>
        }
      >
        <PlatformSelect allowAll={false} />
        <button className="btn h-9" onClick={() => setInput(defaults(platform))}>
          Reset to {platformName} defaults
        </button>
        <button
          className="btn btn-primary h-9"
          onClick={async () => {
            await copyFigmaPayload(calcFigmaPayload(input, r));
            toast('Copied layout · press ⌘V in Figma to paste the scaffold');
          }}
        >
          <FigmaIcon size={14} /> Copy layout for Figma
        </button>
      </Toolbar>
    <div className="@container"><div className="grid gap-5 p-6 @2xl:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <Group title="Frame" summary={`${input.w} × ${input.h}`}>
          <label className="col-span-2 flex flex-col gap-1.5">
            <span className="text-[12px] text-muted">Preset</span>
            <select
              className="field"
              value={presetId}
              onChange={(e) => {
                const p = presets.find((x) => x.id === e.target.value);
                if (p) set({ w: p.w, h: p.h, top: p.top, bottom: p.bottom });
              }}
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.w}×{p.h}
                </option>
              ))}
              {presetId === 'custom' && <option value="custom">Custom</option>}
            </select>
          </label>
          <Num label="Width" value={input.w} onChange={(w) => set({ w })} />
          <Num label="Height" value={input.h} onChange={(h) => set({ h })} />
          <Num label={mobile ? 'Status bar inset' : 'Top inset'} value={input.top} onChange={(top) => set({ top })} />
          <Num label={mobile ? 'Home indicator inset' : 'Bottom inset'} value={input.bottom} onChange={(bottom) => set({ bottom })} />
        </Group>

        <Group title="Shell" summary={SHELLS[platform].find((s) => s.id === input.shell)?.name ?? ''}>
          <label className="col-span-2 flex flex-col gap-1.5">
            <span className="text-[12px] text-muted">Layout</span>
            <select className="field" value={input.shell} onChange={(e) => set({ shell: e.target.value as ShellId })}>
              {SHELLS[platform].map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          {hasSidebar && <Num label="Sidebar width" value={input.sidebar} onChange={(sidebar) => set({ sidebar })} />}
          {hasTop && <Num label={mobile ? (platform === 'ios' ? 'Nav bar height' : 'Top app bar') : 'Top bar height'} value={input.topBar} onChange={(topBar) => set({ topBar })} />}
          {hasBottom && <Num label={platform === 'ios' ? 'Tab bar height' : 'Navigation bar'} value={input.bottomBar} onChange={(bottomBar) => set({ bottomBar })} />}
        </Group>

        <Group title="Grid & spacing" summary={`${input.columns} col · ${input.gutter} gutter · ${input.padding} margin`}>
          <Num label="Page padding (margin)" value={input.padding} onChange={(padding) => set({ padding })} step={4} />
          <Num label="Gutter" value={input.gutter} onChange={(gutter) => set({ gutter })} step={4} />
          <Num label="Columns" value={input.columns} onChange={(columns) => set({ columns: Math.max(1, columns) })} unit="" />
        </Group>

        <Group title="Content block" summary={BLOCKS.find((b) => b.id === input.block)?.name ?? ''}>
          <label className="col-span-2 flex flex-col gap-1.5">
            <span className="text-[12px] text-muted">Block</span>
            <select className="field" value={input.block} onChange={(e) => set({ block: e.target.value as BlockId })}>
              {BLOCKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          {input.block === 'cards' && <Num label="Items per row" value={input.perRow} onChange={(perRow) => set({ perRow: Math.max(1, perRow) })} unit="" />}
          {input.block !== 'form' && <Num label="Gap" value={input.gap} onChange={(gap) => set({ gap })} step={4} />}
          {(input.block === 'list' || input.block === 'table') && <Num label="Row height" value={input.rowHeight} onChange={(rowHeight) => set({ rowHeight })} step={4} />}
          {input.block === 'form' && <Num label="Max form width" value={input.formWidth} onChange={(formWidth) => set({ formWidth })} step={8} />}
        </Group>

      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
            <span className="text-[13px] font-semibold">Preview</span>
            <label className="ml-auto flex cursor-pointer items-center gap-2 text-[12px] text-muted hover:text-ink">
              <input type="checkbox" className="size-3.5 accent-[#c5f48b]" checked={showCols} onChange={(e) => setShowCols(e.target.checked)} /> Show columns
            </label>
            <span className="font-mono text-[11.5px] text-muted">
              {input.w} × {input.h}
            </span>
          </div>
          <PreviewBox>{(width) => <LayoutPreview input={input} r={r} showCols={showCols} maxW={width} device={device} />}</PreviewBox>
        </section>

        <Results input={input} r={r} onApply={(patch) => set(patch)} />

        <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold">Spec</span>
            <div className="ml-auto flex gap-2">
              <button
                className="btn h-7 text-[12px]"
                onClick={async () => {
                  await copyText(specText);
                  toast('Spec copied as text');
                }}
              >
                <Copy size={13} /> Copy text
              </button>
              <button
                className="btn h-7 text-[12px]"
                onClick={async () => {
                  await copyText(
                    `.layout {\n  display: grid;\n  grid-template-columns: repeat(${input.columns}, minmax(0, 1fr));\n  gap: ${input.gutter}px;\n  padding-inline: ${input.padding}px;\n} /* column ≈ ${fmt(r.column)}px at ${fmt(r.contentW)}px content */`,
                  );
                  toast('CSS grid copied');
                }}
              >
                <Copy size={13} /> Copy CSS grid
              </button>
              <button
                className="btn h-7 text-[12px]"
                onClick={async () => {
                  await copyText(JSON.stringify({ input, result: r }, null, 2));
                  toast('Spec copied as JSON');
                }}
              >
                <Copy size={13} /> Copy JSON
              </button>
            </div>
          </div>
          <pre className="overflow-auto rounded-lg bg-[#101515] p-3 font-mono text-[11.5px] leading-relaxed text-ink">{specText}</pre>
        </section>
      </div>
    </div>
    </div>
    </div>
  );
}

function buildSpec(i: CalcInput, r: CalcResult, frameName: string): string {
  const shell = SHELLS[i.platform].find((s) => s.id === i.shell)?.name;
  const bars = [r.sidebar && `sidebar ${r.sidebar}`, r.topBar && `top bar ${r.topBar}`, r.bottomBar && `bottom bar ${r.bottomBar}`].filter(Boolean).join(', ');
  const lines = [
    `Frame        ${frameName} · ${i.w}×${i.h}${i.top || i.bottom ? ` (insets ${i.top} top / ${i.bottom} bottom)` : ''}`,
    `Shell        ${shell}${bars ? ` · ${bars}` : ''}`,
    `Content      ${fmt(r.contentW)}×${fmt(r.contentH)} · inner ${fmt(r.innerW)}×${fmt(r.innerH)}`,
    `Grid         ${i.columns} columns · gutter ${i.gutter} · margin ${i.padding} → column ${fmt(r.column)}`,
    `Figma grid   Columns, Count ${i.columns}, Type Stretch, Margin ${i.padding}, Gutter ${i.gutter}${r.sidebar ? ` (on a ${fmt(r.contentW)}-wide content frame)` : ''}`,
  ];
  if (i.block === 'cards') lines.push(`Cards        ${i.perRow} per row · gap ${i.gap} → item ${fmt(r.itemW)}${r.span ? ` (spans ${r.span} columns)` : ''}`);
  if (i.block === 'list' || i.block === 'table') lines.push(`${i.block === 'list' ? 'List' : 'Table'}         row ${i.rowHeight} · gap ${i.gap} → ${r.rowsVisible} rows above the fold`);
  if (i.block === 'form') lines.push(`Form         ${fmt(r.formW)} wide, centred`);
  return lines.join('\n');
}

function Group({ title, summary, children }: { title: string; summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-xl border border-line bg-surface">
      <button className="flex w-full items-center gap-3 px-4 py-3 text-left" onClick={() => setOpen(!open)}>
        <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold">{title}</span>
        <span className="ml-auto min-w-0 truncate text-right font-mono text-[11.5px] text-muted">{summary}</span>
        <ChevronDown size={16} className={`shrink-0 text-muted transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <div className="grid grid-cols-2 gap-3 border-t border-line px-4 pb-4 pt-3">{children}</div>}
    </section>
  );
}

function Num({ label, value, onChange, step = 1, unit = 'px' }: { label: string; value: number; onChange: (v: number) => void; step?: number; unit?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] text-muted">{label}</span>
      <div className="flex h-9 items-center rounded-lg border border-line bg-input focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15">
        <button type="button" className="grid h-full w-8 shrink-0 place-items-center text-muted hover:text-ink" onClick={() => onChange(Math.max(0, value - step))} aria-label={`Decrease ${label}`}>
          <Minus size={14} />
        </button>
        <input
          type="number"
          className="h-full min-w-0 flex-1 bg-transparent text-center font-mono text-[13px] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          value={value}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Math.max(0, +e.target.value))}
        />
        {unit && <span className="pr-1 text-[11px] text-muted">{unit}</span>}
        <button type="button" className="grid h-full w-8 shrink-0 place-items-center text-muted hover:text-ink" onClick={() => onChange(value + step)} aria-label={`Increase ${label}`}>
          <Plus size={14} />
        </button>
      </div>
    </label>
  );
}

function Results({ input: i, r, onApply }: { input: CalcInput; r: CalcResult; onApply: (p: Partial<CalcInput>) => void }) {
  const colSugs = isWhole(r.column) ? [] : suggestions(i, 'column');
  const itemSugs = i.block === 'cards' && !isWhole(r.itemW) ? suggestions(i, 'item') : [];
  const off4 = (['padding', 'gutter', 'gap'] as const).filter((k) => i[k] % 4 !== 0);

  const rows: { label: string; formula: string; value: string; state: 'ok' | 'warn' | 'info'; note?: string; sugs?: ReturnType<typeof suggestions> }[] = [
    { label: 'Content width', formula: r.sidebar ? `${i.w} − ${r.sidebar} sidebar` : `${i.w}`, value: fmt(r.contentW), state: 'info' },
    { label: 'Inner width', formula: `${fmt(r.contentW)} − 2 × ${i.padding}`, value: fmt(r.innerW), state: 'info' },
    {
      label: 'Column',
      formula: `(${fmt(r.innerW)} − ${i.columns - 1} × ${i.gutter}) ÷ ${i.columns}`,
      value: fmt(r.column),
      state: isWhole(r.column) ? 'ok' : 'warn',
      note: isWhole(r.column)
        ? undefined
        : r.contentW % 2 === 1
          ? `Odd content width (${fmt(r.contentW)}): with even padding and gutters the columns can never be whole. Use the suggestion, or let column widths flex and keep only margins and gutters fixed.`
          : 'Not a whole number; elements on the grid will land on sub-pixels.',
      sugs: colSugs,
    },
  ];
  if (i.block === 'cards')
    rows.push({
      label: 'Item width',
      formula: `(${fmt(r.innerW)} − ${i.perRow - 1} × ${i.gap}) ÷ ${i.perRow}`,
      value: fmt(r.itemW),
      state: isWhole(r.itemW) ? 'ok' : 'warn',
      note: r.span ? `Spans exactly ${r.span} grid columns.` : i.columns % i.perRow === 0 ? `Set gap = gutter (${i.gutter}) to snap items to the grid.` : undefined,
      sugs: itemSugs,
    });
  rows.push({
    label: 'Content height',
    formula: [i.h, i.top && `${i.top} inset`, r.topBar && `${r.topBar} bar`, r.bottomBar && `${r.bottomBar} bar`, i.bottom && `${i.bottom} inset`].filter(Boolean).join(' − '),
    value: fmt(r.contentH),
    state: 'info',
  });
  if (i.block === 'list' || i.block === 'table')
    rows.push({ label: 'Rows above the fold', formula: `⌊(${fmt(r.innerH)} + ${i.gap}) ÷ (${i.rowHeight} + ${i.gap})⌋`, value: String(r.rowsVisible), state: 'info' });
  if (i.block === 'form') rows.push({ label: 'Form width', formula: `min(${i.formWidth}, ${fmt(r.innerW)})`, value: fmt(r.formW), state: 'info' });

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="border-b border-line px-4 py-2.5 text-[13px] font-semibold">Results</div>
      <div className="divide-y divide-line">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-2 px-4 py-3">
            <div className="flex items-center gap-3">
              {row.state === 'ok' ? <CheckCircle2 size={16} className="shrink-0 text-[#6fd195]" /> : row.state === 'warn' ? <AlertTriangle size={16} className="shrink-0 text-[#f0c35a]" /> : <Info size={16} className="shrink-0 text-muted" />}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-[13px] font-medium">{row.label}</span>
                <span className="font-mono text-[11.5px] text-muted">{row.formula}</span>
              </div>
              <span className={`font-mono text-[15px] font-semibold ${row.state === 'warn' ? 'text-[#f0c35a]' : ''}`}>{row.value}</span>
            </div>
            {row.note && <div className="pl-7 text-[12px] text-muted">{row.note}</div>}
            {row.sugs && row.sugs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pl-7">
                {row.sugs.map((s) => (
                  <button key={s.label} className="chip h-7 gap-1.5 border-[#6b5618] bg-[#3d3217] text-[12px] text-[#f0c35a]" onClick={() => onApply(s.patch)}>
                    <Wand2 size={12} /> {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {off4.length > 0 && (
          <div className="flex items-center gap-3 px-4 py-3 text-[12.5px] text-[#f0c35a]">
            <AlertTriangle size={16} /> {off4.join(', ')} {off4.length > 1 ? 'are' : 'is'} off the 4pt grid.
          </div>
        )}
      </div>
    </section>
  );
}

function PreviewBox({ children }: { children: (width: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth - 32));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="preview-stage grid place-items-center px-6 py-7">
      {children(width)}
    </div>
  );
}

type Device = 'laptop' | 'monitor' | 'tablet' | 'phone';

function LayoutPreview({ input: i, r, showCols, maxW: boxW, device }: { input: CalcInput; r: CalcResult; showCols: boolean; maxW: number; device: Device }) {
  const pad = 28;
  const maxW = Math.max(200, boxW - pad * 2), maxH = 430;
  const s = Math.min(maxW / i.w, maxH / i.h);
  const W = i.w * s, H = i.h * s;

  // chassis geometry (all in canvas px, derived from the scaled screen)
  const bz = device === 'laptop' ? Math.max(6, W * 0.02) : device === 'monitor' ? Math.max(8, W * 0.022) : device === 'tablet' ? Math.max(9, W * 0.03) : Math.max(5, W * 0.022);
  const deckH = device === 'laptop' ? Math.max(11, W * 0.03) : 0; // laptop base
  const overhang = device === 'laptop' ? W * 0.09 : 0;
  const chin = device === 'monitor' ? bz * 1.7 : 0;
  const standH = device === 'monitor' ? Math.max(22, H * 0.09) : 0;
  const standBar = device === 'monitor' ? 7 : 0;
  const exT = bz;
  const exSide = Math.max(bz, overhang);
  const exB = device === 'laptop' ? deckH : device === 'monitor' ? bz + chin + standH + standBar : bz;

  const ox = pad + exSide;
  const oy = pad + exT;
  const X = (v: number) => ox + v * s;
  const Y = (v: number) => oy + v * s;

  const contentX = r.sidebar;
  const contentY = i.top + r.topBar;
  const innerX = contentX + i.padding;
  const innerY = contentY + i.padding;
  const radius = device === 'phone' ? 55 * s : device === 'tablet' ? 22 * s : 6;

  const items: ReactNode[] = [];
  if (i.block === 'cards') {
    const itemH = Math.max(40, r.itemW * 0.72);
    for (let row = 0; innerY + row * (itemH + i.gap) + itemH <= contentY + r.contentH - i.padding && row < 6; row++)
      for (let c = 0; c < i.perRow; c++)
        items.push(<rect key={`${row}-${c}`} x={X(innerX + c * (r.itemW + i.gap))} y={Y(innerY + row * (itemH + i.gap))} width={r.itemW * s} height={itemH * s} rx={4} fill="#e9e6fb" stroke="#8578d8" strokeWidth={1} />);
  } else if (i.block === 'list' || i.block === 'table') {
    for (let row = 0; row < Math.min(r.rowsVisible, 40); row++)
      items.push(<rect key={row} x={X(innerX)} y={Y(innerY + row * (i.rowHeight + i.gap))} width={r.innerW * s} height={i.rowHeight * s} rx={i.block === 'table' ? 0 : 3} fill={i.block === 'table' && row === 0 ? '#ded9f7' : '#e9e6fb'} stroke="#8578d8" strokeWidth={0.75} />);
  } else {
    const fx = innerX + (r.innerW - r.formW) / 2;
    items.push(<rect key="form" x={X(fx)} y={Y(innerY)} width={r.formW * s} height={Math.min(r.innerH, 360) * s} rx={6} fill="#e9e6fb" stroke="#8578d8" />);
  }

  // dimension lines on the dark stage use stage colours; ones inside the white frame use violet ink
  const dim = (x1: number, x2: number, y: number, label: string, below = false, inFrame = false) => {
    const line = inFrame ? '#8a86c0' : '#5d6f60';
    const text = inFrame ? '#5b55a0' : '#aebfae';
    return (
      <g>
        <line x1={x1} x2={x2} y1={y} y2={y} stroke={line} strokeWidth={1} />
        <line x1={x1} x2={x1} y1={y - 4} y2={y + 4} stroke={line} />
        <line x1={x2} x2={x2} y1={y - 4} y2={y + 4} stroke={line} />
        <text x={(x1 + x2) / 2} y={below ? y + 14 : y - 6} textAnchor="middle" fontSize={11} fontFamily="JetBrains Mono, ui-monospace, monospace" fill={text}>
          {label}
        </text>
      </g>
    );
  };

  const svgW = W + exSide * 2 + pad * 2;
  const svgH = H + exT + exB + pad * 2;
  const chassisStroke = '#434d4f';
  const chassisFill = '#14171a';

  return (
    <svg width={svgW} height={svgH} className="h-auto max-w-full" viewBox={`0 0 ${svgW} ${svgH}`}>
      <defs>
        <clipPath id="frameclip">
          <rect x={ox} y={oy} width={W} height={H} rx={radius} />
        </clipPath>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#d6d5d0" strokeWidth="2" />
        </pattern>
      </defs>
      {dim(ox, ox + W, pad - 10, `${i.w}px frame`)}

      {/* device chassis behind the screen */}
      {device === 'laptop' && (
        <g>
          <rect x={ox - bz} y={oy - bz} width={W + bz * 2} height={H + bz} rx={8} fill={chassisFill} stroke={chassisStroke} />
          <circle cx={ox + W / 2} cy={oy - bz / 2} r={Math.max(1.5, bz * 0.16)} fill="#5a666a" />
          <rect x={ox - overhang} y={oy + H} width={W + overhang * 2} height={deckH} rx={deckH * 0.42} fill="#262c2e" stroke={chassisStroke} />
          <rect x={ox - overhang + 3} y={oy + H + 1} width={W + overhang * 2 - 6} height={1.4} fill="#4d5759" />
          <rect x={ox + W / 2 - W * 0.08} y={oy + H} width={W * 0.16} height={deckH * 0.52} rx={deckH * 0.26} fill="#14181a" />
        </g>
      )}
      {device === 'monitor' && (
        <g>
          <rect x={ox - bz} y={oy - bz} width={W + bz * 2} height={H + bz + chin} rx={10} fill={chassisFill} stroke={chassisStroke} />
          <circle cx={ox + W / 2} cy={oy + H + chin / 2} r={1.6} fill="#5a666a" />
          <path d={`M ${ox + W / 2 - W * 0.045} ${oy + H + chin} L ${ox + W / 2 + W * 0.045} ${oy + H + chin} L ${ox + W / 2 + W * 0.06} ${oy + H + chin + standH} L ${ox + W / 2 - W * 0.06} ${oy + H + chin + standH} Z`} fill="#202628" stroke={chassisStroke} />
          <rect x={ox + W / 2 - W * 0.14} y={oy + H + chin + standH} width={W * 0.28} height={standBar} rx={standBar / 2} fill="#262c2e" stroke={chassisStroke} />
        </g>
      )}
      {(device === 'phone' || device === 'tablet') && (
        <g>
          <rect x={ox - bz} y={oy - bz} width={W + bz * 2} height={H + bz * 2} rx={radius + bz} fill={chassisFill} stroke={chassisStroke} />
          {device === 'phone' && (
            <g fill={chassisStroke}>
              <rect x={ox + W + bz - 1} y={oy + H * 0.2} width={2.5} height={H * 0.07} rx={1.2} />
              <rect x={ox - bz - 1.5} y={oy + H * 0.18} width={2.5} height={H * 0.05} rx={1.2} />
              <rect x={ox - bz - 1.5} y={oy + H * 0.25} width={2.5} height={H * 0.05} rx={1.2} />
            </g>
          )}
          {device === 'tablet' && <circle cx={ox + W / 2} cy={oy - bz / 2} r={Math.max(1.5, bz * 0.14)} fill="#5a666a" />}
        </g>
      )}

      <g clipPath="url(#frameclip)">
        <rect x={ox} y={oy} width={W} height={H} fill="#ffffff" />
        {i.top > 0 && <rect x={pad} y={pad} width={W} height={i.top * s} fill="url(#hatch)" />}
        {i.bottom > 0 && <rect x={pad} y={Y(i.h - i.bottom)} width={W} height={i.bottom * s} fill="url(#hatch)" />}
        {r.sidebar > 0 && (
          <g>
            <rect x={pad} y={Y(i.top)} width={r.sidebar * s} height={(i.h - i.top - i.bottom) * s} fill="#f1f0ed" stroke="#d6d5d0" />
            <text x={X(r.sidebar / 2)} y={Y(i.h / 2)} textAnchor="middle" fontSize={11} fill="#6b6a66">
              Sidebar {r.sidebar}
            </text>
          </g>
        )}
        {r.topBar > 0 && (
          <g>
            <rect x={X(contentX)} y={Y(i.top)} width={r.contentW * s} height={r.topBar * s} fill="#f7f7f5" stroke="#d6d5d0" />
            <text x={X(contentX) + 8} y={Y(i.top) + (r.topBar * s) / 2 + 4} fontSize={11} fill="#6b6a66">
              {i.platform === 'web' ? 'Top bar' : i.platform === 'ios' ? 'Nav bar' : 'Top app bar'} {r.topBar}
            </text>
          </g>
        )}
        {r.bottomBar > 0 && (
          <g>
            <rect x={X(contentX)} y={Y(i.h - i.bottom - r.bottomBar)} width={r.contentW * s} height={r.bottomBar * s} fill="#f7f7f5" stroke="#d6d5d0" />
            <text x={X(contentX) + 8} y={Y(i.h - i.bottom - r.bottomBar) + (r.bottomBar * s) / 2 + 4} fontSize={11} fill="#6b6a66">
              {i.platform === 'ios' ? 'Tab bar' : 'Navigation bar'} {r.bottomBar}
            </text>
          </g>
        )}
        {showCols &&
          Array.from({ length: i.columns }, (_, c) => (
            <rect key={c} x={X(innerX + c * (r.column + i.gutter))} y={Y(contentY)} width={Math.max(0, r.column * s)} height={r.contentH * s} fill="rgba(109,99,221,0.12)" />
          ))}
        {items}
        {device === 'phone' && i.platform === 'ios' && i.top >= 44 && (
          <rect x={ox + W / 2 - W * 0.125} y={oy + Math.max(5, i.top * s * 0.2)} width={W * 0.25} height={Math.min(20, Math.max(8, i.top * s * 0.42))} rx={Math.min(10, Math.max(4, i.top * s * 0.21))} fill="#0d1012" />
        )}
        {device === 'phone' && i.platform === 'android' && (
          <circle cx={ox + W / 2} cy={oy + Math.max(6, i.top * s * 0.5)} r={Math.min(4.5, Math.max(2.5, W * 0.014))} fill="#0d1012" />
        )}
      </g>
      <rect x={ox} y={oy} width={W} height={H} rx={radius} fill="none" stroke="#565e60" strokeWidth={1} />
      {dim(X(innerX), X(innerX + r.innerW), oy + H + exB + 12, `${fmt(r.innerW)}px usable grid width`, true)}
      {i.block === 'cards' && r.itemW * s > 40 && dim(X(innerX) + 4, X(innerX + r.itemW) - 4, Y(innerY) + 10, fmt(r.itemW), true, true)}
    </svg>
  );
}
