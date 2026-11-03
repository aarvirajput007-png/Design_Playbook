/**
 * The final design, read with its reasoning: each screen at full fidelity, numbered pins placed
 * on the real elements (measured from data-pin), and the pin's plain-language explanation with
 * the Iris technique and the law behind it. Used in the Design stage and the storyboard.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Maximize2 } from 'lucide-react';
import { KITS, fontsUrl } from '../../styles/kits';
import { SCREEN_H, SCREEN_W } from '../../styles/KitScreens';
import { OPERATIONS, TECHNIQUES } from '../../iris/taxonomy';
import { copyForFigma } from '../../lib/copy';
import { useToast } from '../../lib/toast';
import { Avatar } from '../Avatar';
import { specialist } from '../helpers';
import type { FinalDesign } from './types';

const tech = (id: string) => TECHNIQUES.find((t) => t.id === id);
const op = (id: string) => OPERATIONS.find((o) => o.id === id)!;

export function DesignViewer({ d, compact }: { d: FinalDesign; compact?: boolean }) {
  const toast = useToast();
  const kit = KITS.find((k) => k.id === d.kit)!;
  const [si, setSi] = useState(0);
  const [pi, setPi] = useState(0);
  const [showPins, setShowPins] = useState(true);
  const s = d.screens[si];
  const pin = s.pins[pi] ?? s.pins[0];
  const t = pin && tech(pin.tech);
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [rects, setRects] = useState<Record<number, { x: number; y: number; w: number; h: number }>>({});
  useEffect(() => {
    if (document.getElementById('kit-fonts')) return;
    const l = document.createElement('link');
    l.id = 'kit-fonts';
    l.rel = 'stylesheet';
    l.href = fontsUrl();
    document.head.appendChild(l);
  }, []);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / SCREEN_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // measure every pinned element in screen coordinates (fonts can shift layout, so measure again)
  useLayoutEffect(() => {
    const measure = () => {
      const r = root.current;
      if (!r) return;
      const base = r.getBoundingClientRect();
      const k = base.width / SCREEN_W;
      const out: typeof rects = {};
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
  }, [si, scale]);
  useEffect(() => setPi(0), [si]);
  const r = pin && rects[pin.n];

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

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Screens">
          {d.screens.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={si === i} onClick={() => setSi(i)} className={`h-8 rounded-lg border px-3 text-[12.5px] transition-colors ${si === i ? 'border-transparent bg-accent text-on-accent' : 'border-line hover:bg-hover'}`}>
              {i + 1} · {x.name}
            </button>
          ))}
        </div>
        <span className="ml-auto flex gap-2">
          <button className="btn h-8 text-[12.5px]" onClick={() => setShowPins(!showPins)} aria-pressed={showPins}>
            {showPins ? <EyeOff size={13} /> : <Eye size={13} />} {showPins ? 'Hide pins' : 'Show pins'}
          </button>
          <button
            className="btn h-8 text-[12.5px]"
            onClick={async () => {
              const el = root.current?.firstElementChild as HTMLElement | null;
              if (!el) return;
              await copyForFigma(el, scale, `${kit.name} · ${s.name}`, 'web');
              toast('Copied · press ⌘V in Figma to paste with auto layout');
            }}
          >
            Copy to Figma
          </button>
        </span>
      </div>

      <div className={`grid gap-5 ${compact ? '' : 'xl:grid-cols-[minmax(0,1fr)_340px]'}`}>
        <div ref={box} className="relative w-full overflow-hidden rounded-xl ring-1 ring-black/30" style={{ aspectRatio: `${SCREEN_W} / ${SCREEN_H}` }}>
          <div ref={root} style={{ position: 'absolute', left: 0, top: 0, width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
            <s.C k={kit} />
          </div>
          {showPins && r && <div className="pointer-events-none absolute rounded-md border-2 border-[#9be26b] bg-[#9be26b]/10 transition-all duration-300" style={{ left: r.x * scale - 3, top: r.y * scale - 3, width: r.w * scale + 6, height: r.h * scale + 6 }} />}
          {showPins &&
            s.pins.map((p, i) => {
              const b = rects[p.n];
              if (!b) return null;
              return (
                <button
                  key={p.n}
                  onClick={() => setPi(i)}
                  aria-label={`Pin ${i + 1}: ${tech(p.tech)?.name}`}
                  aria-pressed={pi === i}
                  className={`absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[11px] font-bold shadow-md transition-colors ${pi === i ? 'border-[#1b2614] bg-[#c5f48b] text-[#1b2614]' : 'border-white bg-[#1b2614] text-white hover:bg-[#2e4224]'}`}
                  // just outside the element's top-left corner, so the pin never covers what it explains
                  style={{ left: Math.max(12, b.x * scale - 12), top: Math.max(12, b.y * scale + 10) }}
                >
                  {i + 1}
                </button>
              );
            })}
        </div>

        {pin && (
          <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-accent text-[11px] font-bold text-on-accent">{pi + 1}</span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: t ? op(t.op).colour : undefined }}>
                {t ? `${op(t.op).name} → ${t.name}` : pin.tech}
              </span>
            </div>
            <Part label="What you see">{pin.what}</Part>
            <Part label="Why it works here">{pin.why}</Part>
            <Part label="Watch out" warn>
              {pin.against}
            </Part>
            <div className="flex flex-wrap gap-2 pt-1">
              {t?.law && (
                <a href={`#/guidelines/${t.law.ref}`} className="btn h-8 text-[12px]">
                  {t.law.label} <ArrowUpRight size={12} />
                </a>
              )}
              {t && (
                <a href={`#/iris/${t.op}/${t.id}`} className="btn h-8 text-[12px]">
                  <Maximize2 size={12} /> {t.name} in Iris
                </a>
              )}
            </div>
            <div className="mt-auto flex gap-1 pt-2">
              {s.pins.map((_, i) => (
                <button key={i} onClick={() => setPi(i)} aria-label={`Pin ${i + 1}`} className={`h-1.5 flex-1 rounded-full ${i === pi ? 'bg-accent' : 'bg-[#2c3334] hover:bg-[#3a4344]'}`} />
              ))}
            </div>
          </aside>
        )}
      </div>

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
        <Avatar id={d.by} size={24} /> Built by {specialist(d.by).name} in the {kit.name} kit from Direction {d.direction}. Example content (prices, filings, numbers) is illustrative.
      </p>
    </div>
  );
}

function Part({ label, children, warn }: { label: string; children: string; warn?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 rounded-lg border p-3 ${warn ? 'border-[#4a3e2c] bg-[#221d16]' : 'border-[#2f3c31] bg-[#19221c]'}`}>
      <span className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${warn ? 'text-[#f1c45c]' : 'text-[#a9c18d]'}`}>{label}</span>
      <span className="text-[13px] leading-relaxed">{children}</span>
    </div>
  );
}
