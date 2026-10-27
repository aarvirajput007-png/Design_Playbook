import { useEffect, useRef, useState } from 'react';
import { Check, Code, X } from 'lucide-react';
import type { IconEntry, Platform } from '../types';
import { Icon } from '../renderers/util';
import { copyText, elementToSvg } from '../lib/copy';
import { useToast } from '../lib/toast';
import { FigmaIcon } from './FigmaIcon';
import { icons as lucideNodes } from 'lucide';
import { SketchIcon } from './sketch/SketchIcon';
import { ACCENTS, sketchNode, sketchSvgString, type IconNode } from './sketch/sketch';

const STYLES = [
  { id: 'outline', label: 'Outline', note: 'Default for toolbars and inline use.' },
  { id: 'tinted', label: 'Tinted tile', note: 'Feature lists, settings rows, empty states.' },
  { id: 'solid', label: 'Solid tile', note: 'App-icon style; iOS Settings, onboarding.' },
  { id: 'sketch', label: 'Sketch', note: 'Hand-drawn; marketing, onboarding and empty states.' },
] as const;
type Style = (typeof STYLES)[number]['id'];

const ACCENT: Record<Platform, string> = { web: '#3b5bdb', ios: '#007aff', android: '#6750a4' };

/** Lucide path data for the sketch renderer, which redraws the geometry rather than using the React component. */
const nodeFor = (name: string) => lucideNodes[name as keyof typeof lucideNodes] as unknown as IconNode | undefined;

/** First render shows one batch; more load as the sentinel scrolls into view. Sketch is far costlier per icon. */
const BATCH = { plain: 240, sketch: 96 };

/**
 * `native` uses the closest SF Symbol / Material icon where one is known. Otherwise the code points at
 * the Lucide SVG imported as an asset, so the app keeps one consistent icon family on every platform.
 */
function iconCode(icon: IconEntry, platform: Platform, size: number, stroke: number, style: Style, native: boolean): string {
  const slug = icon.slug ?? icon.name.toLowerCase();
  if (style === 'sketch' && platform === 'web')
    return `import { ${icon.name} } from 'lucide';\nimport { SketchIcon } from './sketch/SketchIcon';\n\n<SketchIcon node={${icon.name}} name="${icon.name}" size={${size}} strokeWidth={${stroke}} />`;
  if (platform === 'ios')
    return native && icon.sf
      ? `Image(systemName: "${icon.sf}")\n    .font(.system(size: ${size}, weight: ${stroke >= 2 ? '.semibold' : '.regular'}))`
      : `// Assets: add ${slug}.svg from lucide.dev (stroke ${stroke}), Preserve Vector Data, Render As Template\nImage("${slug}")\n    .resizable()\n    .frame(width: ${size}, height: ${size})`;
  if (platform === 'android')
    return native && icon.material
      ? `Icon(\n    imageVector = Icons.Outlined.${icon.material},\n    contentDescription = null,\n    modifier = Modifier.size(${size}.dp),\n)`
      : `// res/drawable: import ${slug}.svg from lucide.dev (stroke ${stroke}) via Vector Asset Studio\nIcon(\n    painter = painterResource(R.drawable.${slug.replace(/-/g, '_')}),\n    contentDescription = null,\n    modifier = Modifier.size(${size}.dp),\n)`;
  return `import { ${icon.name} } from 'lucide-react';\n\n<${icon.name} size={${size}} strokeWidth={${stroke}} />`;
}

interface Look {
  style: Style;
  size: number;
  stroke: number;
  platform: Platform;
}

/** Background, foreground, inner padding and corner radius of one icon tile in the current look. */
function tileLook({ style, size, platform }: Look) {
  if (style === 'outline' || style === 'sketch') return { bg: 'transparent', fg: '#1c1c1a', pad: 0, radius: 0 };
  const accent = ACCENT[platform];
  const pad = Math.round(size * 0.4);
  const radius = platform === 'ios' ? Math.round((size + pad * 2) * 0.225) : platform === 'android' ? (size + pad * 2) / 2 : 10;
  return style === 'tinted' ? { bg: `${accent}1a`, fg: accent, pad, radius } : { bg: accent, fg: '#fff', pad, radius };
}

const esc = (v: string | number) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const nodeMarkup = (node: IconNode) => node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}/>`).join('');

/** Previews shown in the selection bar before the rest collapse into a "+N" count. */
const BAR_PREVIEWS = 3;

/** Icons per row in a copied set; enough for a typical toolbar or feature list. */
const SET_COLUMNS = 8;

/**
 * One SVG holding every picked icon in the current look, laid out in rows. Each icon is its own `<g id>`,
 * which Figma turns into a separately named, editable layer on paste.
 */
function setSvg(entries: IconEntry[], look: Look): string {
  const { size, stroke, style } = look;
  const t = tileLook(look);
  const box = size + t.pad * 2;
  const gap = Math.max(16, Math.round(box * 0.5));
  const cols = Math.min(SET_COLUMNS, entries.length);
  const rows = Math.ceil(entries.length / SET_COLUMNS);
  const w = cols * box + (cols - 1) * gap, h = rows * box + (rows - 1) * gap;
  const body = entries
    .map((ic, i) => {
      const node = nodeFor(ic.name);
      if (!node) return '';
      const x = (i % SET_COLUMNS) * (box + gap), y = Math.floor(i / SET_COLUMNS) * (box + gap);
      const inner = (style === 'sketch' ? sketchNode(node, stroke, { accents: ACCENTS[ic.name] }) : nodeMarkup(node)).replace(/currentColor/g, t.fg);
      const tileRect = t.bg === 'transparent' ? '' : `<rect width="${box}" height="${box}" rx="${t.radius}" fill="${t.bg}"/>`;
      return `<g id="${esc(ic.name)}" transform="translate(${x} ${y})">${tileRect}<g transform="translate(${t.pad} ${t.pad}) scale(${size / 24})" fill="none" stroke="${t.fg}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${inner}</g></g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${body}</svg>`;
}

/** Code for several icons at once: one import line on web, the snippets back to back on native. */
function setCode(entries: IconEntry[], look: Look, native: boolean): string {
  const { platform, size, stroke, style } = look;
  if (platform === 'web') {
    const names = entries.map((i) => i.name);
    if (style === 'sketch')
      return `import { ${names.join(', ')} } from 'lucide';\nimport { SketchIcon } from './sketch/SketchIcon';\n\n${names.map((n) => `<SketchIcon node={${n}} name="${n}" size={${size}} strokeWidth={${stroke}} />`).join('\n')}`;
    return `import { ${names.join(', ')} } from 'lucide-react';\n\n${names.map((n) => `<${n} size={${size}} strokeWidth={${stroke}} />`).join('\n')}`;
  }
  return entries.map((i) => iconCode(i, platform, size, stroke, style, native)).join('\n\n');
}

export function IconGrid({
  icons,
  platform,
  picked,
  pickedEntries,
  onPick,
}: {
  icons: IconEntry[];
  platform: Platform;
  /** Names of icons ticked for a multi-copy; survives filtering, so a set can be built across searches. */
  picked: string[];
  pickedEntries: IconEntry[];
  onPick: (next: string[]) => void;
}) {
  const [style, setStyle] = useState<Style>('outline');
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(platform === 'android' ? 2 : 1.75);
  const [native, setNative] = useState(false);
  // Sketch redraws each icon via the SVG DOM, so any change to what is rendered starts again from one batch.
  // Tying the count to a key (rather than resetting in an effect) keeps the first render after a change small.
  const renderKey = `${style}|${size}|${stroke}|${icons.length}|${icons[0]?.name}`;
  const batch = style === 'sketch' ? BATCH.sketch : BATCH.plain;
  const [shown, setShown] = useState({ key: renderKey, n: batch });
  const limit = shown.key === renderKey ? shown.n : batch;
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setShown({ key: renderKey, n: limit + batch }), { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [limit, renderKey]);
  const toast = useToast();
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  const look: Look = { style, size, stroke, platform };
  const t = tileLook(look);
  const tile = () => ({ background: t.bg, color: t.fg, borderRadius: t.radius, padding: t.pad });
  const selecting = picked.length > 0;
  const toggle = (name: string) => onPick(picked.includes(name) ? picked.filter((n) => n !== name) : [...picked, name]);

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-[14.5px] font-semibold">Icons</h3>
        <span className="text-[12px] text-muted">
          {icons.length} icons · one Lucide family: 24px grid, round caps and joins
        </span>
        <div className="ml-auto flex items-center gap-2">
          {platform !== 'web' && (
            <div className="flex rounded-lg border border-line bg-[#f3f2ef] p-0.5" title="Code for copied icons">
              {[false, true].map((n) => (
                <button
                  key={String(n)}
                  onClick={() => setNative(n)}
                  title={n ? `Use ${platform === 'ios' ? 'SF Symbols' : 'Material icons'} where an equivalent is known (mixes icon styles)` : 'Same Lucide drawing on every platform'}
                  className={`h-7 rounded-md px-3 text-[12px] font-medium ${native === n ? 'bg-white shadow-sm' : 'text-muted'}`}
                >
                  {n ? (platform === 'ios' ? 'SF Symbols' : 'Material') : 'Lucide code'}
                </button>
              ))}
            </div>
          )}
          <div className="flex rounded-lg border border-line bg-[#f3f2ef] p-0.5">
            {STYLES.map((s, k) => (
              <button key={s.id} onClick={() => setStyle(s.id)} title={s.note} className={`h-7 rounded-md px-3 text-[12px] font-medium ${style === s.id ? 'bg-white shadow-sm' : 'text-muted'}`}>
                {k === 0 && '★ '}
                {s.label}
              </button>
            ))}
          </div>
          <select className="field h-8 w-auto text-[12px]" value={size} onChange={(e) => setSize(+e.target.value)}>
            {[16, 20, 24, 32].map((s) => (
              <option key={s} value={s}>
                {s}px
              </option>
            ))}
          </select>
          <select className="field h-8 w-auto text-[12px]" value={stroke} onChange={(e) => setStroke(+e.target.value)}>
            {[1.25, 1.5, 1.75, 2, 2.5].map((s) => (
              <option key={s} value={s}>
                stroke {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      {icons.length === 0 && <div className="rounded-lg border border-dashed border-line p-10 text-center text-[13px] text-muted">No icons match these filters.</div>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
        {icons.slice(0, limit).map((ic) => {
          const on = picked.includes(ic.name);
          return (
          <div
            key={ic.name}
            // once a set is started, clicking anywhere on a tile adds or removes it
            onClick={selecting ? () => toggle(ic.name) : undefined}
            className={`group relative flex flex-col items-center gap-2 rounded-lg border px-2 pb-2 pt-4 ${
              on ? 'border-accent bg-[#f1f4fd]' : 'border-transparent hover:border-line hover:bg-[#faf9f7]'
            } ${selecting ? 'cursor-pointer' : ''}`}
          >
            <button
              role="checkbox"
              aria-checked={on}
              aria-label={`Select ${ic.name}`}
              onClick={(e) => {
                e.stopPropagation();
                toggle(ic.name);
              }}
              className={`absolute left-1.5 top-1.5 grid size-4 place-items-center rounded border ${
                on ? 'border-accent bg-accent text-white' : 'border-[#cfcec9] bg-white'
              } ${on || selecting ? '' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}`}
            >
              {on && <Check size={11} strokeWidth={3} />}
            </button>
            <div ref={(el) => void (refs.current[ic.name] = el)} className="grid place-items-center" style={tile()}>
              {style === 'sketch' && nodeFor(ic.name) ? (
                <SketchIcon node={nodeFor(ic.name)!} name={ic.name} size={size} strokeWidth={stroke} />
              ) : (
                <Icon name={ic.name} size={size} strokeWidth={stroke} />
              )}
            </div>
            <span className="w-full truncate text-center text-[11px] text-muted" title={ic.useCases.join(', ')}>
              {native && platform === 'ios' && ic.sf ? ic.sf : native && platform === 'android' && ic.material ? ic.material : ic.name}
            </span>
            <div className={`absolute right-1 top-1 hidden gap-0.5 ${selecting ? '' : 'group-hover:flex'}`}>
              <button
                className="icon-btn size-6 bg-white"
                title="Copy SVG for Figma"
                onClick={async () => {
                  const node = nodeFor(ic.name);
                  const el = refs.current[ic.name];
                  if (style === 'sketch' && node) {
                    await copyText(sketchSvgString(node, { size, strokeWidth: stroke, color: '#1c1c1a', accents: ACCENTS[ic.name] }));
                  } else if (el) {
                    await copyText(elementToSvg(el));
                  } else return;
                  toast(`${ic.name} SVG copied`);
                }}
              >
                <FigmaIcon size={12} />
              </button>
              <button
                className="icon-btn size-6 bg-white"
                title="Copy code"
                onClick={async () => {
                  await copyText(iconCode(ic, platform, size, stroke, style, native));
                  toast(`${ic.name} code copied`);
                }}
              >
                <Code size={12} />
              </button>
            </div>
          </div>
          );
        })}
      </div>
      {limit < icons.length && <div ref={sentinel} className="h-px" />}

      {selecting && (
        <div className="sticky bottom-4 z-20 mx-auto flex max-w-full items-center gap-3 rounded-xl bg-ink py-2 pl-4 pr-2 text-white shadow-xl">
          <span className="whitespace-nowrap text-[13px] font-medium tabular-nums">{picked.length} selected</span>
          <div className="flex items-center gap-1">
            {pickedEntries.slice(0, BAR_PREVIEWS).map((ic) => (
              <button
                key={ic.name}
                onClick={() => toggle(ic.name)}
                title={`Remove ${ic.name}`}
                className="group/p relative grid size-8 shrink-0 place-items-center rounded-md bg-white/10 hover:bg-white/20"
              >
                <Icon name={ic.name} size={16} strokeWidth={stroke} />
                <X size={10} className="absolute -right-1 -top-1 hidden rounded-full bg-white p-px text-ink group-hover/p:block" />
              </button>
            ))}
            {pickedEntries.length > BAR_PREVIEWS && (
              <span
                className="grid h-8 min-w-8 place-items-center rounded-md bg-white/10 px-2 text-[12px] font-medium tabular-nums"
                title={pickedEntries.slice(BAR_PREVIEWS).map((i) => i.name).join(', ')}
              >
                +{pickedEntries.length - BAR_PREVIEWS}
              </span>
            )}
          </div>
          <button
            className="btn h-8 shrink-0 border-white bg-white text-[12.5px] text-ink hover:bg-[#ecebe7]"
            onClick={async () => {
              await copyText(setSvg(pickedEntries, look));
              toast(`${pickedEntries.length} icons copied: paste into Figma with ⌘V`);
            }}
          >
            <FigmaIcon size={13} /> Copy for Figma
          </button>
          <button
            className="btn h-8 shrink-0 border-white/20 bg-transparent text-[12.5px] text-white hover:bg-white/10"
            onClick={async () => {
              await copyText(setCode(pickedEntries, look, native));
              toast(`Code for ${pickedEntries.length} icons copied`);
            }}
          >
            <Code size={13} /> Copy code
          </button>
          <button className="icon-btn shrink-0 text-white/70 hover:bg-white/10 hover:text-white" onClick={() => onPick([])} title="Clear selection" aria-label="Clear selection">
            <X size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
