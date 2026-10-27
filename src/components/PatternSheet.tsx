import { useEffect, useState, type ReactNode } from 'react';
import { AlertTriangle, Check, Copy, X } from 'lucide-react';
import type { LibraryItem, PatternLogic, Platform, Variation } from '../types';
import { buildPrompt, measure, type Measured } from '../lib/spec-sheet';
import { MOTION } from '../lib/motion';
import { copyText } from '../lib/copy';
import { useToast } from '../lib/toast';

const H = ({ children }: { children: ReactNode }) => <h4 className="label-caps mb-2 mt-6 first:mt-0">{children}</h4>;
const UNIT = { web: 'px', ios: 'pt', android: 'dp' } as const;
/** Minimum touch target per platform guideline. */
const MIN_TARGET = { web: 24, ios: 44, android: 48 } as const;

/** Measured spec sheet: re-measures whenever the shown variation changes. */
export function SpecsTab({ getRoot, variation, platform }: { getRoot: () => HTMLElement | null; variation: Variation; platform: Platform }) {
  const [m, setM] = useState<Measured | null>(null);
  useEffect(() => {
    // wait a frame so the preview has rendered the new variation
    const t = setTimeout(() => {
      const r = getRoot();
      setM(r ? measure(r) : null);
    }, 120);
    return () => clearTimeout(t);
  }, [variation, getRoot]);

  if (!m) return <p className="text-[13px] text-muted">Measuring…</p>;
  const u = UNIT[platform];
  const offGrid = m.parts.flatMap((p) => p.offGrid.map((v) => `${p.name} ${v}`));
  return (
    <div className="flex flex-col">
      <p className="mb-4 text-[12.5px] leading-relaxed text-muted">Measured live from the rendered component, in {u === 'px' ? 'CSS px' : `${u} (1 CSS px = 1 ${u})`}.</p>

      <div className="mb-2 flex flex-wrap gap-2">
        <Check4 ok={!offGrid.length} label={offGrid.length ? `${offGrid.length} value${offGrid.length > 1 ? 's' : ''} off the 4${u} grid` : `Spacing on the 4${u} grid`} detail={offGrid.join(', ')} />
        {m.minTarget && (
          <Check4
            ok={m.minTarget.h >= MIN_TARGET[platform]}
            label={`Smallest target ${m.minTarget.w}×${m.minTarget.h} (min ${MIN_TARGET[platform]})`}
            detail={m.minTarget.name}
          />
        )}
      </div>

      <H>Parts</H>
      <div className="overflow-hidden rounded-lg ring-1 ring-line">
        <table className="w-full text-[12px]">
          <thead className="bg-[#1d2322] text-left text-muted">
            <tr>
              {['Part', 'Size', 'Padding', 'Gap', 'Radius'].map((h) => (
                <th key={h} className="px-2.5 py-1.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono">
            {m.parts.map((p, i) => (
              <tr key={i} className="border-t border-line">
                <td className="max-w-[110px] truncate px-2.5 py-1.5 font-sans font-medium capitalize" title={p.name}>
                  {p.name}
                </td>
                <td className="px-2.5 py-1.5">
                  {p.w}×{p.h}
                </td>
                <td className={`px-2.5 py-1.5 ${p.offGrid.some((v) => p.padding.split(' ').includes(v)) ? 'text-[#f0a45a]' : ''}`}>{p.padding}</td>
                <td className={`px-2.5 py-1.5 ${p.offGrid.includes(p.gap) ? 'text-[#f0a45a]' : ''}`}>{p.gap}</td>
                <td className="px-2.5 py-1.5">{p.radius}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H>Type</H>
      <div className="flex flex-col gap-1">
        {m.type.map((t, i) => (
          <div key={i} className="flex items-baseline gap-3 rounded-md px-1 py-1 text-[12px]">
            <span className="w-24 shrink-0 font-mono">
              {t.size}/{t.line} · {t.weight}
            </span>
            <span className="min-w-0 flex-1 truncate">{t.sample}</span>
            {/* the measured colour as a swatch: most samples are dark-on-light and unreadable on the panel itself */}
            <span className="size-3 shrink-0 rounded-sm ring-1 ring-white/15" style={{ background: t.color.split(' ')[0] }} />
            <span className="shrink-0 font-mono text-[11px] text-muted">{t.color}</span>
          </div>
        ))}
      </div>

      <H>Colours</H>
      <div className="flex flex-wrap gap-1.5">
        {m.colors.map((c) => (
          <button key={c.value} onClick={() => copyText(c.value.split(' ')[0])} title={`Copy ${c.value}`} className="flex items-center gap-1.5 rounded-md py-0.5 pl-0.5 pr-2 ring-1 ring-line hover:bg-hover">
            <span className="size-4 rounded" style={{ background: c.value.split(' ')[0], opacity: c.value.includes('%') ? parseInt(c.value.split(' ')[1]) / 100 : 1, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)' }} />
            <span className="font-mono text-[11px]">{c.value}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Check4({ ok, label, detail }: { ok: boolean; label: string; detail?: string }) {
  return (
    <span title={detail} className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium ${ok ? 'bg-[#1d3527] text-[#6fd195]' : 'bg-[#3d3217] text-[#f0c35a]'}`}>
      {ok ? <Check size={13} /> : <AlertTriangle size={13} />}
      {label}
    </span>
  );
}

/** The reasoning: anatomy, sizes per platform, states, when to use, how others do it, a11y, copy, motion. */
export function LogicTab({ logic, platform }: { logic: PatternLogic | undefined; platform: Platform }) {
  const toast = useToast();
  if (!logic)
    return (
      <div className="rounded-xl border border-dashed border-line p-5 text-[13px] leading-relaxed text-muted">
        The pattern sheet for this component is being written: anatomy, sizes per platform, states, when to use it, how Apple, Google and Shopify do it, accessibility, copy and motion. It appears here automatically.
      </div>
    );
  return (
    <div className="flex flex-col">
      <p className="text-[13.5px] leading-relaxed text-ink">{logic.summary}</p>

      <H>Anatomy</H>
      <ol className="flex flex-col gap-1.5">
        {logic.anatomy.map((a, i) => (
          <li key={i} className="flex gap-2.5 text-[12.5px] leading-relaxed">
            <span className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full bg-[#4a2338] font-mono text-[10px] font-semibold text-[#be185d]">{i + 1}</span>
            <span>
              <span className="font-medium text-ink">{a.part}</span> <span className="text-muted">· {a.spec}</span>
            </span>
          </li>
        ))}
      </ol>

      <H>Sizes</H>
      <div className="overflow-hidden rounded-lg ring-1 ring-line">
        <table className="w-full text-[12px]">
          <thead className="bg-[#1d2322] text-left text-muted">
            <tr>
              <th className="px-2.5 py-1.5 font-medium" />
              {(['web', 'ios', 'android'] as const).map((p) => (
                <th key={p} className={`px-2.5 py-1.5 font-medium ${p === platform ? 'text-ink' : ''}`}>
                  {p === 'web' ? 'Web' : p === 'ios' ? 'iOS' : 'Android'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logic.sizes.map((s, i) => (
              <tr key={i} className="border-t border-line align-top">
                <td className="px-2.5 py-1.5 font-medium">{s.property}</td>
                {(['web', 'ios', 'android'] as const).map((p) => (
                  <td key={p} className={`px-2.5 py-1.5 text-[12px] leading-snug ${p === platform ? 'bg-[#243041] text-ink' : 'text-muted'}`}>
                    {s[p]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H>States</H>
      <div className="flex flex-col divide-y divide-line rounded-lg ring-1 ring-line">
        {logic.states.map((s, i) => (
          <div key={i} className="flex gap-3 px-3 py-2 text-[12.5px] leading-relaxed">
            <span className="w-20 shrink-0 font-medium capitalize">{s.state}</span>
            <span className="text-muted">{s.guidance}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <H>Use when</H>
          <ul className="flex flex-col gap-1.5">
            {logic.whenToUse.map((w, i) => (
              <li key={i} className="flex gap-1.5 text-[12.5px] leading-relaxed">
                <Check size={13} className="mt-1 shrink-0 text-[#6fd195]" /> {w}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <H>Avoid when</H>
          <ul className="flex flex-col gap-1.5">
            {logic.whenNotTo.map((w, i) => (
              <li key={i} className="flex gap-1.5 text-[12.5px] leading-relaxed">
                <X size={13} className="mt-1 shrink-0 text-[#f97066]" /> {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <H>How others do it</H>
      <div className="flex flex-col gap-2">
        {(
          [
            ['Apple', logic.platforms.apple],
            ['Google', logic.platforms.google],
            ['Shopify', logic.platforms.shopify],
          ] as const
        ).map(([who, text]) => (
          <div key={who} className="rounded-lg bg-[#1d2322] px-3 py-2 text-[12.5px] leading-relaxed">
            <span className="font-semibold">{who}</span> <span className="text-muted">· {text}</span>
          </div>
        ))}
      </div>

      <H>Accessibility</H>
      <ul className="flex flex-col gap-1.5">
        {logic.accessibility.map((a, i) => (
          <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#5a6563]" /> {a}
          </li>
        ))}
      </ul>

      <H>Copy</H>
      <div className="flex flex-col gap-1.5">
        {logic.copy.map((c, i) => (
          <button
            key={i}
            className="group flex items-start gap-2 rounded-lg px-2.5 py-2 text-left ring-1 ring-line hover:bg-hover"
            onClick={async () => {
              await copyText(c.text);
              toast('Copied');
            }}
            title={c.note}
          >
            <span className="mt-0.5 shrink-0 rounded bg-[#242a2b] px-1.5 py-px text-[10.5px] font-semibold uppercase tracking-wide text-muted">{c.context}</span>
            <span className="flex-1 text-[12.5px] leading-relaxed">{c.text}</span>
            <Copy size={12} className="mt-1 shrink-0 text-muted opacity-0 group-hover:opacity-100" />
          </button>
        ))}
      </div>

      <H>Motion</H>
      <div className="flex flex-col gap-1.5">
        {logic.motion.map((mo, i) => {
          const p = MOTION.find((x) => x.id === mo.preset);
          return (
            <a key={i} href="#/motion" className="flex items-baseline gap-2 text-[12.5px] leading-relaxed hover:underline">
              <span className="shrink-0 font-medium">{p?.name ?? mo.preset}</span>
              <span className="shrink-0 font-mono text-[11px] text-muted">{p ? `${p.duration}ms` : ''}</span>
              <span className="text-muted">{mo.use}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/** Copyable "build this" prompt for Cursor / Claude Code. */
export function PromptTab({ item, variation, logic, getRoot }: { item: LibraryItem; variation: Variation; logic: PatternLogic | undefined; getRoot: () => HTMLElement | null }) {
  const toast = useToast();
  const [m, setM] = useState<Measured | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const r = getRoot();
      setM(r ? measure(r) : null);
    }, 120);
    return () => clearTimeout(t);
  }, [variation, getRoot]);
  const prompt = buildPrompt(item, variation, logic, m);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12.5px] leading-relaxed text-muted">Paste into Cursor or Claude Code. It carries the measured spec, states, accessibility rules, copy, motion and your design tokens, so the result matches this reference.</p>
      <button
        className="btn btn-primary h-9 justify-center"
        onClick={async () => {
          await copyText(prompt);
          toast('Prompt copied');
        }}
      >
        <Copy size={14} /> Copy prompt
      </button>
      <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-lg bg-[#101515] p-3 font-mono text-[11.5px] leading-relaxed text-[#e8e8e3]">{prompt}</pre>
    </div>
  );
}
