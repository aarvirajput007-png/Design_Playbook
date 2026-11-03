/**
 * Final design · GenStudio "New video" builder · Direction A with B's stage, built by Jules.
 * The agreed conditions are the spec: a dominant dark 9:16 stage, script beats as scene tiles,
 * line-level AI actions with Undo, a free draft before the paid Generate, no ghost Export, q3 kept
 * open, one step container, the accent only on the single primary, placeholders for unknown figures.
 *
 * No brand kit: the screens carry their own tokens (below) and ignore k.
 * Palette: PREMIUM "Bone · Espresso · Burnt Orange" (premium-bone-orange).
 * Type: Instrument Serif (display, 32 / 48 only) + Instrument Sans (text, 12 / 14 / 16 / 20), tabular numbers.
 * Spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48. Flex and gap only, no margins, no absolute positioning.
 * Imagery: the product and presenter photos are cropped from the owner's screenshot with CSS.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Captions, Check, Download, Link2, Maximize2, Pause, Pencil, Play, RefreshCw, Search, Undo2, Volume2 } from 'lucide-react';
import type { FinalDesign } from './types';

/* ---------- tokens ---------- */

const W = 1280;
const H = 800;

const C = {
  // quiet tone 1: Bone, the working column
  bone: '#f5f1e8',
  paper: '#fcfaf6',
  ink: '#2b211c',
  ink2: '#6b5d53',
  line: '#e3dbcd',
  line2: '#cdbfab',
  // quiet tone 2: Espresso, the stage
  stage: '#2b211c',
  onStage: '#f5f1e8',
  onStage2: '#b6a898',
  stageLine: '#46382f',
  scrim: 'rgba(31,24,20,0.8)',
  // the loud one: Burnt Orange, the single primary only
  accent: '#c2410c',
  onAccent: '#ffffff',
  disabled: '#e6dfd2',
  onDisabled: '#7a6c61',
  // photo backdrops sampled from the screenshot
  greyPortrait: '#b9bab6',
  greyProduct: '#e7e6e2',
};

const DISPLAY = "'Instrument Serif', 'Source Serif 4', Georgia, serif";
const TEXT = "'Instrument Sans', 'Inter', system-ui, sans-serif";

const d = (size: 32 | 48 | 24, x?: CSSProperties): CSSProperties => ({ fontFamily: DISPLAY, fontSize: size, lineHeight: 1.05, fontWeight: 400, letterSpacing: '-0.01em', color: C.ink, ...x });
const t = (size: 12 | 14 | 16 | 20, x?: CSSProperties): CSSProperties => ({ fontFamily: TEXT, fontSize: size, lineHeight: size >= 16 ? 1.45 : 1.4, fontWeight: 400, color: C.ink, ...x });
const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' };
const row = (gap: number, x?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'row', gap, ...x });
const col = (gap: number, x?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...x });
const focusRing: CSSProperties = { outline: `2px solid ${C.ink}`, outlineOffset: 2 };

/* ---------- crops from the owner's screenshot (1892 × 1228) ---------- */

type Box = [number, number, number, number];
const SHOT = '/studio/test3-genstudio.png';
const SRC_W = 1892;
const SRC_H = 1228;
const PRODUCT: Box = [423, 371, 57, 57];
const EMMA: Box = [426, 637, 178, 132]; // stops above the old "Emma" label chip
const MEI: Box = [632, 638, 176, 174];
const KWAME: Box = [836, 638, 176, 174];
const ADA: Box = [1041, 638, 176, 174];

function fit(b: Box, tw: number, th: number) {
  const s = Math.max(tw / b[2], th / b[3]);
  return { size: `${SRC_W * s}px ${SRC_H * s}px`, pos: `${-b[0] * s + (tw - b[2] * s) / 2}px ${-b[1] * s + (th - b[3] * s) / 2}px` };
}
function crop(b: Box, tw: number, th: number, x?: CSSProperties): CSSProperties {
  const f = fit(b, tw, th);
  return { width: tw, height: th, flexShrink: 0, backgroundImage: `url(${SHOT})`, backgroundSize: f.size, backgroundPosition: f.pos, backgroundRepeat: 'no-repeat', ...x };
}
/** a crop whose bottom edge fades into the backdrop, so a chest-height portrait sits in a 9:16 frame */
function cropFade(b: Box, tw: number, th: number, to: string): CSSProperties {
  const f = fit(b, tw, th);
  return { width: tw, height: th, flexShrink: 0, backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 62%, ${to} 100%), url(${SHOT})`, backgroundSize: `100% 100%, ${f.size}`, backgroundPosition: `0 0, ${f.pos}`, backgroundRepeat: 'no-repeat' };
}

/* ---------- small parts ---------- */

/** an unknown figure: dashed underline and an asterisk tied to a footnote */
function Ph({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span style={{ ...num, borderBottom: `1px dashed ${dark ? C.onStage2 : C.ink2}`, whiteSpace: 'nowrap' }}>
      {children}
      <span style={{ color: dark ? C.onStage2 : C.ink2 }}>*</span>
    </span>
  );
}

function Primary({ children, icon, disabled, wide, pin }: { children: ReactNode; icon?: ReactNode; disabled?: boolean; wide?: boolean; pin?: number }) {
  return (
    <span
      data-pin={pin}
      style={{
        ...row(8, { alignItems: 'center', justifyContent: 'center' }),
        height: 44,
        padding: '0 20px',
        borderRadius: 8,
        background: disabled ? C.disabled : C.accent,
        whiteSpace: 'nowrap',
        flex: wide ? 1 : undefined,
        ...t(16, { fontWeight: 600, color: disabled ? C.onDisabled : C.onAccent, lineHeight: 1 }),
      }}
    >
      {children}
      {icon}
    </span>
  );
}

function Quiet({ children, icon, dark, small }: { children: ReactNode; icon?: ReactNode; dark?: boolean; small?: boolean }) {
  return (
    <span style={{ ...row(6, { alignItems: 'center' }), height: small ? 28 : 32, padding: small ? '0 10px' : '0 12px', borderRadius: 8, border: `1px solid ${dark ? C.stageLine : C.line2}`, whiteSpace: 'nowrap', ...t(small ? 12 : 14, { fontWeight: 500, color: dark ? C.onStage : C.ink, lineHeight: 1 }) }}>
      {icon}
      {children}
    </span>
  );
}

function TextLink({ children, icon, dark }: { children: ReactNode; icon?: ReactNode; dark?: boolean }) {
  return (
    <span style={{ ...row(6, { alignItems: 'center' }), whiteSpace: 'nowrap', ...t(14, { fontWeight: 500, color: dark ? C.onStage : C.ink, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: dark ? C.onStage2 : C.line2 }) }}>
      {icon}
      {children}
    </span>
  );
}

function Marker({ s, n }: { s: 'done' | 'open' | 'next'; n: number }) {
  const base: CSSProperties = { width: 22, height: 22, borderRadius: 11, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...t(12, { fontWeight: 600, lineHeight: 1 }), ...num };
  if (s === 'done')
    return (
      <span style={{ ...base, background: C.ink }}>
        <Check size={12} color={C.bone} strokeWidth={3} />
      </span>
    );
  if (s === 'open') return <span style={{ ...base, border: `1.5px solid ${C.ink}`, color: C.ink }}>{n}</span>;
  return <span style={{ ...base, border: `1px solid ${C.line2}`, color: C.ink2 }}>{n}</span>;
}

/* ---------- the working column ---------- */

const STEPS = ['Product', 'Script', 'Tone', 'Presenter', 'Review'];

function Crumbs({ saved = 'Saved · just now' }: { saved?: string }) {
  return (
    <div style={row(8, { alignItems: 'center', height: 20 })}>
      <span style={t(14, { fontWeight: 600 })}>GenStudio</span>
      <span style={t(14, { color: C.line2 })}>/</span>
      <span style={t(14, { color: C.ink2 })}>Projects</span>
      <span style={t(14, { color: C.line2 })}>/</span>
      <span style={t(14, { fontWeight: 500 })}>Untitled video</span>
      <span style={{ flex: 1 }} />
      <span style={{ ...row(4, { alignItems: 'center' }), ...t(12, { color: C.ink2 }) }}>
        <Check size={12} color={C.ink2} />
        {saved}
      </span>
    </div>
  );
}

function Ticks({ cur, pin }: { cur: number; pin?: number }) {
  return (
    <div data-pin={pin} style={col(8)}>
      <div style={row(4)}>
        {STEPS.map((s, i) => (
          <span key={s} style={{ flex: 1, height: i + 1 === cur ? 4 : 3, borderRadius: 2, background: i + 1 < cur ? C.ink2 : i + 1 === cur ? C.ink : C.line, alignSelf: 'flex-end' }} />
        ))}
      </div>
      <div style={row(4)}>
        {STEPS.map((s, i) => (
          <span key={s} style={{ flex: 1, ...t(12, { color: i + 1 === cur ? C.ink : C.ink2, fontWeight: i + 1 === cur ? 600 : 400 }) }}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function Stack({ children, pin }: { children: ReactNode; pin?: number }) {
  return (
    <div data-pin={pin} style={{ ...col(0), border: `1px solid ${C.line}`, borderRadius: 12, background: C.paper, overflow: 'hidden', flexShrink: 0 }}>
      {children}
    </div>
  );
}

function DoneRow({ n, title, summary, thumb, last }: { n: number; title: string; summary: ReactNode; thumb?: Box; last?: boolean }) {
  return (
    <div style={{ ...row(12, { alignItems: 'center' }), padding: '10px 16px', borderBottom: last ? undefined : `1px solid ${C.line}` }}>
      <Marker s="done" n={n} />
      {thumb && <span style={crop(thumb, 28, 28, { borderRadius: 6 })} />}
      <span style={{ ...row(8, { alignItems: 'baseline' }), flex: 1, minWidth: 0 }}>
        <span style={t(14, { fontWeight: 600, whiteSpace: 'nowrap' })}>{title}</span>
        <span style={t(14, { color: C.ink2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 })}>{summary}</span>
      </span>
      <TextLink>Edit</TextLink>
    </div>
  );
}

function NextRow({ n, title, hint, last }: { n: number; title: string; hint?: string; last?: boolean }) {
  return (
    <div style={{ ...row(12, { alignItems: 'center' }), padding: '8px 16px', borderBottom: last ? undefined : `1px solid ${C.line}` }}>
      <Marker s="next" n={n} />
      <span style={t(14, { fontWeight: 500 })}>{title}</span>
      <span style={{ flex: 1 }} />
      {hint && <span style={t(12, { color: C.ink2 })}>{hint}</span>}
    </div>
  );
}

function Open({ n, title, help, children, last, flush }: { n: number; title: string; help: ReactNode; children: ReactNode; last?: boolean; flush?: boolean }) {
  return (
    <div style={{ ...col(16), padding: 20, borderBottom: last ? undefined : `1px solid ${C.line}` }}>
      <div style={row(12, { alignItems: 'flex-start' })}>
        <span style={{ display: 'flex', paddingTop: 22 }}>
          <Marker s="open" n={n} />
        </span>
        <div style={col(4, { flex: 1 })}>
          <span style={t(12, { color: C.ink2, ...num })}>Step {n} of 5</span>
          <span style={d(32)}>{title}</span>
          <span style={t(14, { color: C.ink2 })}>{help}</span>
        </div>
      </div>
      <div style={col(16, { paddingLeft: flush ? 0 : 34 })}>{children}</div>
    </div>
  );
}

/* ---------- the stage ---------- */

type Thumb = 'emma' | 'product' | 'slot';

function Scrubber({ at, playing, pct, full }: { at: string; playing?: boolean; pct: number; full?: boolean }) {
  const dark = '#1f1814';
  return (
    <div style={row(12, { alignItems: 'center' })}>
      <span style={{ width: 32, height: 32, borderRadius: 16, background: C.scrim, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {playing ? <Pause size={14} color={C.onStage} fill={C.onStage} /> : <Play size={14} color={C.onStage} fill={C.onStage} />}
      </span>
      <span style={t(12, { fontWeight: 600, color: dark, ...num, whiteSpace: 'nowrap' })}>{at} / 0:12</span>
      <span style={{ flex: 1, height: 3, borderRadius: 2, background: 'rgba(31,24,20,0.22)', display: 'flex' }}>
        <span style={{ width: `${pct}%`, background: dark, borderRadius: 2 }} />
      </span>
      {full && (
        <span style={row(8, { alignItems: 'center' })}>
          <Captions size={16} color={dark} />
          <Volume2 size={16} color={dark} />
          <Maximize2 size={16} color={dark} />
        </span>
      )}
    </div>
  );
}

function Caption({ children, slot, size = 16 }: { children: ReactNode; slot?: boolean; size?: 12 | 14 | 16 }) {
  return (
    <span style={{ alignSelf: 'center', maxWidth: '88%', padding: size === 12 ? '4px 8px' : '8px 12px', borderRadius: 8, background: slot ? 'transparent' : C.scrim, border: slot ? `1.5px dashed ${C.ink}` : undefined, textAlign: 'center', ...t(size, { fontWeight: 600, lineHeight: 1.3, color: slot ? C.ink : '#ffffff' }) }}>
      {children}
    </span>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span style={{ padding: '2px 6px', borderRadius: 4, background: C.scrim, ...t(12, { fontWeight: 600, color: C.onStage, lineHeight: 1.3 }), ...num }}>{children}</span>;
}

/** the user's video, in a 9:16 frame */
function Frame({ mode, w, caption, slot, at = '0:00', pct = 0, playing, full, tag = 'Draft', pin }: { mode: 'product' | 'emma'; w: number; caption: ReactNode; slot?: boolean; at?: string; pct?: number; playing?: boolean; full?: boolean; tag?: string; pin?: number }) {
  const h = Math.round((w * 16) / 9);
  const bg = mode === 'emma' ? C.greyPortrait : C.greyProduct;
  return (
    <div data-pin={pin} style={{ ...col(0), width: w, height: h, borderRadius: 16, background: bg, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ ...row(8, { alignItems: 'center' }), padding: 12 }}>
        <Chip>{tag}</Chip>
        <span style={{ flex: 1 }} />
        <Chip>9:16</Chip>
      </div>
      {mode === 'emma' ? (
        <>
          <span style={cropFade(EMMA, w, Math.round(w * 0.86), bg)} />
          <div style={{ ...col(16), flex: 1, padding: 16, justifyContent: 'flex-end' }}>
            <span style={{ ...row(0, { justifyContent: 'flex-end' }) }}>
              <span style={crop(PRODUCT, Math.round(w * 0.22), Math.round(w * 0.22), { borderRadius: 8, border: '2px solid #ffffff' })} />
            </span>
            <Caption slot={slot}>{caption}</Caption>
            <Scrubber at={at} pct={pct} playing={playing} full={full} />
          </div>
        </>
      ) : (
        <div style={{ ...col(16), flex: 1, padding: 16 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={crop(PRODUCT, Math.round(w * 0.5), Math.round(w * 0.5), { borderRadius: 12 })} />
          </div>
          <Caption slot={slot}>{caption}</Caption>
          <Scrubber at={at} pct={pct} playing={playing} />
        </div>
      )}
    </div>
  );
}

function MiniThumb({ kind, w = 72 }: { kind: Thumb; w?: number }) {
  const h = Math.round((w * 16) / 9);
  if (kind === 'slot')
    return (
      <span style={{ width: w, height: h, borderRadius: 8, border: `1.5px dashed ${C.onStage2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Pencil size={16} color={C.onStage2} />
      </span>
    );
  const bar = <span style={{ alignSelf: 'center', width: '70%', height: 6, borderRadius: 2, background: C.scrim }} />;
  if (kind === 'emma')
    return (
      <span style={{ ...col(0), width: w, height: h, borderRadius: 8, overflow: 'hidden', background: C.greyPortrait, flexShrink: 0 }}>
        <span style={{ height: Math.round(h * 0.12), flexShrink: 0 }} />
        <span style={cropFade(EMMA, w, Math.round(w * 0.86), C.greyPortrait)} />
        <span style={{ ...col(0), flex: 1, justifyContent: 'flex-end', padding: 8 }}>{bar}</span>
      </span>
    );
  return (
    <span style={{ ...col(8), width: w, height: h, borderRadius: 8, overflow: 'hidden', background: C.greyProduct, flexShrink: 0, padding: 8, justifyContent: 'center', alignItems: 'center' }}>
      <span style={crop(PRODUCT, Math.round(w * 0.6), Math.round(w * 0.6), { borderRadius: 4 })} />
      {bar}
    </span>
  );
}

interface BeatTile {
  n: number;
  label: string;
  time: string;
  text: ReactNode;
  kind: Thumb;
}

function Tile({ b, active, note }: { b: BeatTile; active?: boolean; note?: ReactNode }) {
  return (
    <div style={{ ...row(16, { alignItems: 'center' }), padding: 12, borderRadius: 12, border: `1.5px solid ${active ? C.onStage : C.stageLine}` }}>
      <MiniThumb kind={b.kind} />
      <div style={col(4, { flex: 1, minWidth: 0 })}>
        <span style={row(8, { alignItems: 'baseline' })}>
          <span style={t(12, { fontWeight: 600, color: C.onStage, ...num })}>
            {b.n} · {b.label}
          </span>
          <span style={t(12, { color: C.onStage2, ...num })}>{b.time}</span>
        </span>
        <span style={t(16, { color: b.kind === 'slot' ? C.onStage2 : C.onStage })}>{b.text}</span>
        {note && <span style={t(12, { color: C.onStage2 })}>{note}</span>}
      </div>
    </div>
  );
}

const HOOK = 'Glass skin in 15 seconds? Here’s the one step I don’t skip.';
const CTA = 'Tap Shop Now to try Luxe Serum.';
const SLOT = 'Your key benefit, in your words';
const WRITTEN = '‹your benefit line›';
const written = (b: BeatTile): BeatTile => (b.kind === 'slot' ? { ...b, text: WRITTEN, kind: 'product' } : b);

const beats = (hookKind: Thumb): BeatTile[] => [
  { n: 1, label: 'Hook', time: '0–5 s', text: HOOK, kind: hookKind },
  { n: 2, label: 'Benefit', time: '5–9 s', text: SLOT, kind: 'slot' },
  { n: 3, label: 'Call to action', time: '9–12 s', text: CTA, kind: 'product' },
];

function OutputStrip({ cost = 'Cost at generate', costVal = '15 credits', bal = '120', format = 'Change', len = 'about 12 s', lenLabel = 'Length, from the script', pin }: { cost?: string; costVal?: string; bal?: ReactNode; format?: 'Change' | 'Fixed' | 'Rendered'; len?: string; lenLabel?: string; pin?: number }) {
  const cell = (label: string, value: ReactNode, extra?: ReactNode) => (
    <div style={col(4, { flex: 1, paddingLeft: 16, borderLeft: `1px solid ${C.stageLine}` })}>
      <span style={t(12, { color: C.onStage2 })}>{label}</span>
      <span style={{ ...row(8, { alignItems: 'baseline' }), ...t(16, { color: C.onStage, ...num }) }}>
        {value}
        {extra}
      </span>
    </div>
  );
  return (
    <div data-pin={pin} style={col(12)}>
      <div style={row(0)}>
        <div style={col(4, { flex: 1.3 })}>
          <span style={t(12, { color: C.onStage2 })}>Format</span>
          <span style={{ ...row(8, { alignItems: 'baseline' }), ...t(16, { color: C.onStage }) }}>
            9:16 vertical
            {format === 'Change' ? <TextLink dark>Change</TextLink> : <span style={t(12, { color: C.onStage2 })}>{format}</span>}
          </span>
        </div>
        {cell(lenLabel, len)}
        {cell(cost, <Ph dark>{costVal}</Ph>)}
        {cell('Balance', typeof bal === 'string' ? <Ph dark>{bal}</Ph> : bal)}
      </div>
      <span style={t(12, { color: C.onStage2 })}>* Placeholder until the PM confirms pricing and when credits are charged (q5). Previews and voice samples are assumed free.</span>
    </div>
  );
}

function StageTop({ title, note, right }: { title: string; note: string; right?: ReactNode }) {
  return (
    <div style={row(16, { alignItems: 'center', minHeight: 32 })}>
      <span style={row(8, { alignItems: 'baseline' })}>
        <span style={t(14, { fontWeight: 600, color: C.onStage })}>{title}</span>
        <span style={t(14, { color: C.onStage2 })}>{note}</span>
      </span>
      <span style={{ flex: 1 }} />
      {right}
    </div>
  );
}

/* ---------- the frame of every desktop screen ---------- */

const LEFT_W = 480;
const FRAME_W = 336;

function Shell({ left, stage, stagePin }: { left: ReactNode; stage: ReactNode; stagePin?: number }) {
  return (
    <div style={{ ...row(0), width: W, height: H, background: C.bone, overflow: 'hidden', fontFamily: TEXT }}>
      <div style={{ ...col(20), width: LEFT_W, flexShrink: 0, padding: '20px 32px', overflow: 'hidden' }}>{left}</div>
      <div data-pin={stagePin} style={{ ...col(24), flex: 1, background: C.stage, padding: 32, overflow: 'hidden' }}>
        {stage}
      </div>
    </div>
  );
}

function Storyboard({ items, active, header, footer, pin }: { items: BeatTile[]; active?: number; header: ReactNode; footer?: ReactNode; pin?: number }) {
  return (
    <div data-pin={pin} style={col(16, { flex: 1, minWidth: 0, justifyContent: 'center' })}>
      {header}
      {items.map((b) => (
        <Tile key={b.n} b={b} active={active === b.n} note={b.kind === 'slot' ? 'Waiting for your line' : undefined} />
      ))}
      {footer}
    </div>
  );
}

/* ---------- 1 · Script & hook ---------- */

function Beat({ label, time, children, focused, pin, aside }: { label: string; time: string; children: ReactNode; focused?: boolean; pin?: number; aside?: ReactNode }) {
  return (
    <div data-pin={pin} style={{ ...col(4), padding: '10px 12px', borderRadius: 8, background: focused ? C.bone : undefined, ...(focused ? focusRing : {}) }}>
      <span style={row(8, { alignItems: 'baseline' })}>
        <span style={t(12, { fontWeight: 600, color: C.ink2 })}>{label}</span>
        <span style={t(12, { color: C.ink2, ...num })}>{time}</span>
        <span style={{ flex: 1 }} />
        {aside}
      </span>
      {children}
    </div>
  );
}

function ScriptScreen() {
  return (
    <Shell
      stagePin={1}
      left={
        <>
          <Crumbs />
          <Ticks cur={2} />
          <Stack pin={5}>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <Open n={2} title="What they’ll say" help="Edit any line. Nothing renders until step 5.">
              <div style={col(4)}>
                <Beat label="1 · Hook" time="0–5 s" focused pin={3} aside={<span style={t(12, { color: C.ink2, ...num })}>Draft 1 of 3 ›</span>}>
                  <span style={t(16)}>{HOOK}</span>
                  <span style={t(12, { color: C.ink2 })}>Suggested: a question opener suits a 15 s vertical ad</span>
                  <span style={row(8, { alignItems: 'center', paddingTop: 4 })}>
                    <Quiet small>Shorter</Quiet>
                    <Quiet small>More casual</Quiet>
                    <Quiet small>Rewrite</Quiet>
                    <span style={{ flex: 1 }} />
                    <span style={{ ...row(4, { alignItems: 'center' }), whiteSpace: 'nowrap', ...t(12, { fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }) }}>
                      <Undo2 size={12} />
                      Undo
                    </span>
                  </span>
                </Beat>
                <Beat label="2 · Benefit" time="5–9 s" pin={4} aside={<span style={t(12, { fontWeight: 600 })}>Needs your words</span>}>
                  <span style={{ padding: '6px 12px', borderRadius: 8, border: `1.5px dashed ${C.line2}`, ...t(16, { color: C.ink2 }) }}>{SLOT}</span>
                  <span style={t(12, { color: C.ink2 })}>We only read the photo, so we won’t guess claims.</span>
                </Beat>
                <Beat label="3 · Call to action" time="9–12 s">
                  <span style={t(16)}>{CTA}</span>
                </Beat>
              </div>
              <div style={row(12, { alignItems: 'center' })}>
                <Quiet icon={<RefreshCw size={14} />}>Redraft all</Quiet>
                <span style={{ flex: 1 }} />
                <Primary pin={6} icon={<ArrowRight size={16} />}>
                  Continue to tone
                </Primary>
              </div>
            </Open>
            <NextRow n={3} title="Tone" hint="Sets the look of every scene" />
            <NextRow n={4} title="Presenter & voice" />
            <NextRow n={5} title="Review & generate" last />
          </Stack>
        </>
      }
      stage={
        <>
          <StageTop title="Preview" note="Draft · free" right={<Quiet dark icon={<Play size={14} />}>Hear the script · neutral voice, not your presenter</Quiet>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame mode="product" w={FRAME_W} caption={HOOK} />
            <Storyboard
              pin={2}
              items={beats('product')}
              active={1}
              header={
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { fontWeight: 600, color: C.onStage })}>Storyboard</span>
                  <span style={t(14, { color: C.onStage2 })}>3 scenes, one per line of your script</span>
                </span>
              }
              footer={<span style={t(12, { color: C.onStage2 })}>Tiles change as you type. Your presenter appears in step 4.</span>}
            />
          </div>
          <OutputStrip pin={7} />
        </>
      }
    />
  );
}

/* ---------- 2 · Presenter & voice ---------- */

const PRESENTERS: { name: string; voice: string; why: string; box: Box }[] = [
  { name: 'Emma', voice: 'English (UK) · calm, warm', why: 'Soft, even light, like your studio shot', box: EMMA },
  { name: 'Mei', voice: 'English (US) · measured', why: 'Slow, measured delivery suits cinematic', box: MEI },
  { name: 'Kwame', voice: 'English (US) · bright, casual', why: 'Warmer, if you want it less formal', box: KWAME },
  { name: 'Ada', voice: 'English (NG) · friendly', why: 'Relaxed, for a routine-style hook', box: ADA },
];

function PresenterRow({ p, on, pinWhy, pinPlay, pinPick }: { p: (typeof PRESENTERS)[number]; on?: boolean; pinWhy?: number; pinPlay?: number; pinPick?: number }) {
  return (
    <div data-pin={pinPick} style={{ ...row(12, { alignItems: 'center' }), padding: 8, borderRadius: 10, border: on ? `1.5px solid ${C.ink}` : `1px solid ${C.line}`, background: on ? C.bone : C.paper }}>
      <span style={{ width: 18, height: 18, borderRadius: 9, border: `1.5px solid ${on ? C.ink : C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {on && <span style={{ width: 8, height: 8, borderRadius: 4, background: C.ink }} />}
      </span>
      <span style={crop(p.box, 48, 48, { borderRadius: 8 })} />
      <div data-pin={pinWhy} style={col(0, { flex: 1, minWidth: 0 })}>
        <span style={row(8, { alignItems: 'baseline' })}>
          <span style={t(16, { fontWeight: 600 })}>{p.name}</span>
          <span style={t(12, { color: C.ink2, whiteSpace: 'nowrap' })}>{p.voice}</span>
        </span>
        <span style={t(14, { color: C.ink })}>
          {on && <span style={{ fontWeight: 600 }}>Suggested: </span>}
          {p.why}
        </span>
      </div>
      <span data-pin={pinPlay} style={{ width: 32, height: 32, borderRadius: 16, border: `1px solid ${C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Play size={12} color={C.ink} fill={C.ink} />
      </span>
    </div>
  );
}

function PresenterScreen() {
  return (
    <Shell
      left={
        <>
          <Crumbs />
          <Ticks cur={4} />
          <Stack pin={6}>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <DoneRow n={2} title="Script" summary="“Glass skin in 15 seconds?…” · 3 lines" />
            <DoneRow n={3} title="Tone" summary="Luxury Cinematic · suggested" />
            <Open
              n={4}
              title="Who says it"
              flush
              help={
                <>
                  Cast for your tone and script · 4 of <Ph>240</Ph>
                </>
              }
            >
              <div style={col(4)}>
                {PRESENTERS.map((p, i) => (
                  <PresenterRow key={p.name} p={p} on={i === 0} pinWhy={i === 1 ? 1 : undefined} pinPlay={i === 2 ? 2 : undefined} pinPick={i === 0 ? 4 : undefined} />
                ))}
              </div>
              <div style={row(12, { alignItems: 'center' })}>
                <span data-pin={3} style={{ display: 'flex' }}>
                  <TextLink icon={<Search size={14} />}>Browse all</TextLink>
                </span>
                <span style={{ flex: 1 }} />
                <Primary icon={<ArrowRight size={16} />}>Continue to review</Primary>
              </div>
            </Open>
            <NextRow n={5} title="Review & generate" last />
          </Stack>
        </>
      }
      stage={
        <>
          <StageTop title="Preview" note="Draft · free" right={<Quiet dark icon={<Play size={14} />}>Hear the hook in Emma’s voice</Quiet>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame pin={5} mode="emma" w={FRAME_W} caption={HOOK} tag="Draft still" />
            <Storyboard
              items={beats('emma')}
              active={1}
              header={
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { fontWeight: 600, color: C.onStage })}>Storyboard</span>
                  <span style={t(14, { color: C.onStage2 })}>Emma now opens scene 1</span>
                </span>
              }
              footer={<span style={t(12, { color: C.onStage2 })}>Voice sample, not lip-synced. Lip-sync and motion come in the final render.</span>}
            />
          </div>
          <OutputStrip />
        </>
      }
    />
  );
}

/* ---------- 3 · Review & generate ---------- */

function ReviewScreen() {
  const line = (n: number, children: ReactNode, slot?: boolean) => (
    <span style={row(12, { alignItems: 'baseline' })}>
      <span style={t(12, { color: C.ink2, fontWeight: 600, width: 12, ...num })}>{n}</span>
      <span style={t(16, slot ? { color: C.ink2, borderBottom: `1px dashed ${C.ink2}` } : {})}>{children}</span>
    </span>
  );
  return (
    <Shell
      stagePin={1}
      left={
        <>
          <Crumbs />
          <Ticks cur={5} />
          <Stack pin={5}>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <DoneRow n={2} title="Script" summary="3 lines · about 12 s" />
            <DoneRow n={3} title="Tone" summary="Luxury Cinematic" />
            <DoneRow n={4} title="Presenter" thumb={EMMA} summary="Emma · English (UK), calm" />
            <Open n={5} title="Review and generate" help="Check what Emma will say. Each Edit returns here." last>
              <div data-pin={6} style={col(8)}>
                {line(1, HOOK)}
                {line(2, WRITTEN, true)}
                {line(3, CTA)}
              </div>
              <div data-pin={3} style={{ ...col(8), paddingTop: 16, borderTop: `1px solid ${C.line}` }}>
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { color: C.ink2, flex: 1 })}>Generating costs</span>
                  <span style={t(16, { fontWeight: 600 })}>
                    <Ph>15 credits</Ph>
                  </span>
                </span>
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { color: C.ink2, flex: 1 })}>Your balance</span>
                  <span style={t(16, num)}>
                    <Ph>120</Ph> → <Ph>105</Ph>
                  </span>
                </span>
                <span style={t(12, { color: C.ink2 })}>Charged when the render finishes. Cancel free until then.*</span>
              </div>
              <span data-pin={4} style={{ ...row(8, { alignItems: 'center' }), ...t(14, { fontWeight: 500 }) }}>
                <span style={{ width: 18, height: 18, borderRadius: 9, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={11} color={C.bone} strokeWidth={3} />
                </span>
                Free draft loaded · Generate is ready
              </span>
              <div style={row(16, { alignItems: 'center' })}>
                <TextLink>Back</TextLink>
                <span style={{ flex: 1 }} />
                <Primary pin={2}>Generate · 15 credits*</Primary>
              </div>
            </Open>
          </Stack>
        </>
      }
      stage={
        <>
          <StageTop title="Draft preview" note="Stills with Emma’s voice sample · free" right={<span style={t(12, { color: C.onStage2 })}>Lip-sync and motion come in the final render</span>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame mode="emma" w={FRAME_W} caption={WRITTEN} slot at="0:06" pct={50} playing tag="Draft · playing" />
            <Storyboard
              items={beats('emma').map(written)}
              active={2}
              header={
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { fontWeight: 600, color: C.onStage })}>Playing scene 2 of 3</span>
                  <span style={t(14, { color: C.onStage2, ...num })}>0:06 of 0:12</span>
                </span>
              }
              footer={<span style={t(12, { color: C.onStage2 })}>Play it through as often as you like; drafts don’t use credits.*</span>}
            />
          </div>
          <OutputStrip />
        </>
      }
    />
  );
}

/* ---------- 4 · Rendering → result ---------- */

function ResultScreen() {
  const stage = (s: string) => (
    <span key={s} style={{ ...row(4, { alignItems: 'center' }), ...t(12, { color: C.ink }) }}>
      <Check size={12} color={C.ink} strokeWidth={3} />
      {s}
    </span>
  );
  return (
    <Shell
      left={
        <>
          <Crumbs saved="Saved to Projects" />
          <Ticks cur={6} />
          <Stack>
            <DoneRow n={1} title="Untitled video" summary="Luxury Cinematic · Emma · 9:16 · 12 s" />
            <div data-pin={3} style={{ ...col(8), padding: '12px 16px', borderBottom: `1px solid ${C.line}` }}>
              <span style={row(8, { alignItems: 'baseline' })}>
                <span style={t(14, { fontWeight: 600 })}>Rendered</span>
                <span style={t(14, { color: C.ink2 })}>
                  in about <Ph>2 min</Ph>
                </span>
              </span>
              <div style={row(4)}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: C.ink2 }} />
                ))}
              </div>
              <div style={row(16)}>{['Voice', 'Lip-sync', 'Scenes', 'Final'].map(stage)}</div>
            </div>
            <div style={{ ...col(24), padding: 20 }}>
              <div data-pin={1} style={col(8)}>
                <span style={d(48)}>Ready to export</span>
                <span style={t(14, { color: C.ink2 })}>
                  9:16 · 12 s · <Ph>15 credits</Ph> used · <Ph>105</Ph> left
                </span>
              </div>
              <div style={col(12)}>
                <span style={{ display: 'flex' }}>
                  <Primary pin={2} wide icon={<Download size={16} />}>
                    Export MP4
                  </Primary>
                </span>
                <span style={row(8)}>
                  <Quiet icon={<Link2 size={14} />}>Copy share link</Quiet>
                  <Quiet icon={<Captions size={14} />}>Captions (.srt)</Quiet>
                </span>
              </div>
              <div data-pin={4} style={{ ...col(8), paddingTop: 20, borderTop: `1px solid ${C.line}` }}>
                <span style={t(16, { fontWeight: 600 })}>Not sure which will work?</span>
                <span style={t(14, { color: C.ink2 })}>
                  Make 2 variants with Mei and Kwame, everything else kept. <Ph>30 credits</Ph> total, confirmed again before anything renders.
                </span>
                <span style={row(16, { alignItems: 'center', paddingTop: 4 })}>
                  <Quiet>Set up variants</Quiet>
                  <TextLink>
                    Edit and re-render · <Ph>15</Ph>
                  </TextLink>
                </span>
              </div>
            </div>
          </Stack>
          <span style={t(12, { color: C.ink2 })}>* Placeholder until the PM confirms pricing, charging (q5) and render time.</span>
        </>
      }
      stage={
        <>
          <StageTop title="Your video" note="Final render · 12 s" right={<span style={t(12, { color: C.onStage2 })}>Also saved in Projects</span>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame pin={5} mode="emma" w={FRAME_W} caption={HOOK} tag="Final" full />
            <Storyboard
              items={beats('emma').map(written)}
              header={
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { fontWeight: 600, color: C.onStage })}>Scenes</span>
                  <span style={t(14, { color: C.onStage2 })}>select one to jump there</span>
                </span>
              }
            />
          </div>
          <OutputStrip format="Rendered" cost="Charged" bal="105" len="12 s" lenLabel="Length" />
        </>
      }
    />
  );
}

/* ---------- 5 · Narrow width: the stacking order ---------- */

function Phone({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div style={col(12, { alignItems: 'center' })}>
      <div style={{ ...col(0), width: 360, height: 700, borderRadius: 32, border: `1px solid ${C.line2}`, background: C.paper, overflow: 'hidden' }}>{children}</div>
      <span style={t(12, { color: C.ink2 })}>{label}</span>
    </div>
  );
}

function PhoneTop({ step }: { step: string }) {
  return (
    <div style={{ ...row(8, { alignItems: 'center' }), padding: '16px 16px 12px', borderBottom: `1px solid ${C.line}` }}>
      <span style={t(14, { fontWeight: 600 })}>Untitled video</span>
      <span style={{ flex: 1 }} />
      <span style={t(12, { color: C.ink2, ...num })}>{step}</span>
    </div>
  );
}

function Peek({ children, pin }: { children: ReactNode; pin?: number }) {
  return (
    <div data-pin={pin} style={{ ...row(12, { alignItems: 'center' }), padding: 12, background: C.stage, flexShrink: 0 }}>
      {children}
    </div>
  );
}

function MobileScreen() {
  const mini = (b: BeatTile, on?: boolean) => (
    <span key={b.n} style={{ ...row(8, { alignItems: 'center' }), padding: 6, borderRadius: 8, border: `1px solid ${on ? C.onStage : C.stageLine}` }}>
      <MiniThumb kind={b.kind} w={22} />
      <span style={t(12, { color: b.kind === 'slot' ? C.onStage2 : C.onStage, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 })}>
        {b.n} · {b.label}
      </span>
    </span>
  );
  return (
    <div style={{ ...row(48, { alignItems: 'center' }), width: W, height: H, background: C.bone, padding: '0 48px', overflow: 'hidden', fontFamily: TEXT }}>
      <div style={col(24, { width: 300, flexShrink: 0 })}>
        <span style={d(32)}>On a phone, the same three things, stacked</span>
        <div style={col(16)}>
          {[
            ['1', 'Stage peek', 'Your video stays on screen as a short dark band, with its scenes beside it. Tap to see it full size.'],
            ['2', 'The open step', 'Only the current step is shown. Finished steps sit behind “Step 2 of 5”.'],
            ['3', 'One sticky primary', 'Always at the bottom, in thumb reach. When it can’t be used yet, it says why.'],
          ].map(([n, h, b]) => (
            <div key={n} style={row(12, { alignItems: 'flex-start' })}>
              <Marker s="open" n={Number(n)} />
              <div style={col(4)}>
                <span style={t(16, { fontWeight: 600 })}>{h}</span>
                <span style={t(14, { color: C.ink2 })}>{b}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Phone label="Script step: the video stays in view while you write">
        <PhoneTop step="Step 2 of 5" />
        <Peek pin={1}>
          <span style={{ ...col(8), width: 96, height: 171, borderRadius: 8, background: C.greyProduct, padding: 8, alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <span style={{ alignSelf: 'flex-start', display: 'flex' }}>
              <Chip>Draft</Chip>
            </span>
            <span style={crop(PRODUCT, 56, 56, { borderRadius: 6 })} />
            <span style={{ padding: '2px 6px', borderRadius: 4, background: C.scrim, textAlign: 'center', ...t(12, { fontWeight: 600, color: '#ffffff', lineHeight: 1.2 }) }}>Glass skin in 15 seconds?</span>
          </span>
          <div style={col(8, { flex: 1, minWidth: 0 })}>
            {beats('product').map((b) => mini(b, b.n === 1))}
          </div>
        </Peek>
        <div data-pin={2} style={{ ...col(12), flex: 1, padding: 16, overflow: 'hidden' }}>
          <span style={d(24)}>What they’ll say</span>
          <div style={{ ...col(4), padding: 12, borderRadius: 8, background: C.bone, ...focusRing }}>
            <span style={t(12, { fontWeight: 600, color: C.ink2 })}>1 · Hook · 0–5 s</span>
            <span style={t(16)}>{HOOK}</span>
            <span style={row(8, { paddingTop: 4 })}>
              <Quiet small>Shorter</Quiet>
              <Quiet small>More casual</Quiet>
              <Quiet small>Rewrite</Quiet>
            </span>
          </div>
          <div style={{ ...col(4), padding: 12 }}>
            <span style={t(12, { fontWeight: 600, color: C.ink2 })}>2 · Benefit · 5–9 s</span>
            <span style={{ padding: '8px 12px', borderRadius: 8, border: `1.5px dashed ${C.line2}`, ...t(14, { color: C.ink2 }) }}>{SLOT}</span>
          </div>
        </div>
        <div data-pin={3} style={{ ...row(0), padding: 16, borderTop: `1px solid ${C.line}`, background: C.paper }}>
          <Primary wide icon={<ArrowRight size={16} />}>
            Continue to tone
          </Primary>
        </div>
      </Phone>

      <Phone label="Review step: Generate waits for the free draft">
        <PhoneTop step="Step 5 of 5" />
        <Peek pin={5}>
          <span style={{ ...col(8), width: 96, height: 171, borderRadius: 8, background: C.stageLine, padding: 8, justifyContent: 'flex-end', flexShrink: 0 }}>
            <span style={{ height: 6, width: '70%', borderRadius: 2, background: C.onStage2, alignSelf: 'center' }} />
          </span>
          <div style={col(8, { flex: 1 })}>
            <span style={t(14, { fontWeight: 600, color: C.onStage })}>Building draft preview</span>
            <span style={t(12, { color: C.onStage2, ...num })}>Scene 2 of 3 · free</span>
            <span style={{ height: 3, borderRadius: 2, background: C.stageLine, display: 'flex' }}>
              <span style={{ width: '58%', borderRadius: 2, background: C.onStage }} />
            </span>
          </div>
        </Peek>
        <div style={{ ...col(12), flex: 1, padding: 16, overflow: 'hidden' }}>
          <span style={d(24)}>Review and generate</span>
          <div style={col(0)}>
            {[
              ['Script', '3 lines · about 12 s'],
              ['Tone', 'Luxury Cinematic'],
              ['Presenter', 'Emma · English (UK)'],
              ['Format', '9:16 vertical'],
            ].map(([k, v]) => (
              <span key={k} style={{ ...row(8, { alignItems: 'baseline' }), padding: '10px 0', borderBottom: `1px solid ${C.line}` }}>
                <span style={t(14, { fontWeight: 600, width: 80 })}>{k}</span>
                <span style={t(14, { color: C.ink2, flex: 1 })}>{v}</span>
                <TextLink>Edit</TextLink>
              </span>
            ))}
          </div>
        </div>
        <div style={{ ...col(8), padding: 16, borderTop: `1px solid ${C.line}`, background: C.paper }}>
          <span style={row(8, { alignItems: 'baseline' })}>
            <span style={t(14, { color: C.ink2, flex: 1 })}>Cost · balance after</span>
            <span style={t(14, num)}>
              <Ph>15</Ph> · <Ph>120</Ph> → <Ph>105</Ph>
            </span>
          </span>
          <span style={{ display: 'flex' }}>
            <Primary pin={4} wide disabled>
              Generate · waiting for the draft
            </Primary>
          </span>
          <span style={t(12, { color: C.ink2 })}>Unlocks when the free draft has loaded. *Placeholders (q5).</span>
        </div>
      </Phone>
    </div>
  );
}

/* ---------- before ---------- */

function Before() {
  return (
    <div style={{ width: W, height: H, background: '#e9e6e0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <img src={SHOT} alt="GenStudio today: product source, select presenter, scene and vibe, an AI Insight panel and an empty preview" style={{ width: W, height: H, objectFit: 'contain', display: 'block' }} />
    </div>
  );
}

/* ---------- the design ---------- */

export const T3_DESIGN_V1: FinalDesign = {
  kit: '',
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'sequence', text: 'One path from product to export: the current step and its single next action lead, finished steps fold away with Edit, and Export waits until the end.' },
    { op: 'infer', text: 'AI decisions explain themselves where they’re made, so the user can see what was chosen for them, why, and how to override it, without a separate insight panel.' },
    { op: 'differentiate', text: 'The user’s own video, building up in the preview, stands out as the thing being made, above chrome and AI promotion.' },
    { op: 'group', text: 'Everything that sets the output (format, duration, credit cost) sits together with the preview and the Export decision.' },
  ],
  screens: [
    {
      id: 'script',
      name: 'Script & hook, with the stage and scene tiles (step 2 of 5)',
      short: 'Script',
      C: ScriptScreen,
      before: Before,
      changes: {
        added: [
          'A script step before any visual choice: three lines (hook, benefit, call to action), each editable in place.',
          'Line-level AI actions on the focused line (Shorter, More casual, Rewrite), each landing with Undo.',
          'A benefit slot the AI leaves empty (“Needs your words”), because a photo can’t tell it what the product does.',
          'A storyboard of three scene tiles on the stage, one per script line, updating as you type.',
          'A 5-step progress line: Product, Script, Tone, Presenter, Review.',
        ],
        changed: [
          'The preview became the stage: a dark full-height panel taking 800 of 1280 px, showing the product in a 9:16 frame with the hook burned in, instead of “Preview will appear here”.',
          'The step cards became one container: done, open and next told apart by a marker and by height, not green / white / grey fills.',
          'Format, length and cost moved under the stage as one strip; unknown figures are marked with an asterisk.',
          'Blue everywhere became Bone and Espresso, with Burnt Orange only on the one primary.',
        ],
        kept: ['Done steps fold to one line with Edit; the product row still shows what the AI read (Skincare, Glass, Minimalist).', 'One filled action at the end of the open step.'],
      },
      pins: [
        { n: 1, tech: 'scale-contrast', what: 'The dark stage runs the full height and takes 800 of 1280 px; the steps get a 480 px column.', why: 'This is agreed condition 1 (b1’s proportions). Kai checked that in real video tools the canvas dominates. It answers i-maya-5, i-jules-2 and i-arthur-3: the biggest thing on screen is now the user’s video, not an empty placeholder.', against: 'A narrow column makes long steps. Done steps fold to one line and only one step is open, so the column fits 800 px without scrolling here. A short laptop may still need to scroll.' },
        { n: 2, tech: 'similarity', what: 'Three scene tiles, numbered 1–3 with the same labels and timings as the three script lines; the line you’re editing has a light border on the stage too.', why: 'Agreed condition 2, taken from the Google Vids storyboard ref (scene tiles you edit before “Create the draft video”). Matching numbers and labels tie each line to its scene without arrows or explanation. Kept to 3 tiles, inside Kai’s cap of 3–4.', against: 'Kai’s minority point: editing video through text (Descript) isn’t proven for marketers. Here the tiles only mirror the script; nobody edits a tile directly until that is tested.' },
        { n: 3, tech: 'instant-feedback', what: 'The focused hook shows Shorter, More casual and Rewrite, and the last change offers “Undo rewrite”. The line has a visible 2 px focus ring.', why: 'Agreed condition 3. It answers i-elena-2: the AI changes things in plain sight, one line at a time, and can always be undone. The reason for the suggestion sits under the line (PAIR: a reason at the moment of choice).', against: 'Showing these buttons on every line would turn the script into a toolbar. They appear only on the focused line.' },
        { n: 4, tech: 'empty-guidance', what: 'The benefit line is a dashed slot, “Your key benefit, in your words · Needs your words”, with “We only read the photo, so we won’t guess claims.”', why: 'The input is a PNG. Inventing a benefit would repeat the 40% problem (i-kai-1, i-arthur-1) as a product claim. The empty slot tells you what to write and why it’s empty.', against: 'A blank slot slows down people who want a one-click ad. Review names it as missing, so it can’t be skipped by accident and never blocks without a reason.' },
        { n: 5, tech: 'step-indicator', what: 'A 5-part progress line above one bordered container: a filled check for done, an outlined number and a tall body for open, a hairline number for next. Next steps are dark text, readable.', why: 'Keeps the step logic every critic praised (k-maya-1, k-arthur-2) and fixes i-arjun-2 (no “how many left”). State shows through marker and height, not tinted fills (agreed condition 8, i-jules-6: no grey text on grey).', against: 'Jules’s own minority point: familiar step logic doesn’t justify a narrow rail. That’s why the rail only holds the steps, and the stage takes the width.' },
        { n: 6, tech: 'loud-accent', what: 'The only Burnt Orange on the screen is “Continue to tone”. Redraft is outlined; Edit is underlined text.', why: 'Answers i-jules-3 (one blue doing six jobs) and agreed condition 8. Orange on Bone passes 4.5:1 with white text (PREMIUM bone-orange), so the one action is also the one loud thing.', against: 'It stops working the day orange is used for a badge or an error. Errors here use an icon plus words, never orange.' },
        { n: 7, tech: 'common-region', what: 'Format, length, cost and balance in one strip under the stage. Format reads “9:16 vertical · Change”. Cost and balance carry an asterisk and a footnote.', why: 'The group intent and i-maya-6. q3 stays open (agreed condition 6): the row says Change, or Fixed if only one ratio exists, and there’s no platform step. Length comes from the script’s word count. Cost and balance are placeholders until q5 (agreed condition 9).', against: 'Footnotes add noise. There is one footnote, and it goes away once the PM confirms the numbers.' },
      ],
    },
    {
      id: 'presenter',
      name: 'Presenter & voice (step 4 of 5)',
      short: 'Presenter',
      C: PresenterScreen,
      before: Before,
      changes: {
        added: [
          'A name, voice and language on every presenter, plus the reason for that presenter, on its own row.',
          'A play button per presenter that speaks the user’s own hook.',
          '“Browse all presenters” with filters, one click behind the shortlist.',
          'The stage shows Emma with the product and the hook caption as soon as she is picked.',
        ],
        changed: ['The separate AI Insight panel and its 40% claim are gone; each reason sits on its own presenter row.', 'Tone now comes before the presenter (step 3), so the shortlist is cast for the tone.', 'Selection shows with a radio dot and a thicker border, not just a blue outline.'],
        kept: ['A shortlist of four, with one suggested.', 'The real presenter photos, cropped from today’s screen.'],
      },
      pins: [
        { n: 1, tech: 'proximity', what: 'Each presenter’s reason sits on the presenter’s own row, under the name and voice: Mei, “Slow, measured delivery suits cinematic.”', why: 'Answers i-kai-2 and i-maya-3: the reason used to be about 900 px away in an insight panel. PAIR (verified): a specific reason at the moment of choice, with no numeric confidence.', against: 'Reasons get generic fast (“great fit!”). Each one has to name something you can check: light, backdrop, delivery.' },
        { n: 2, tech: 'signifier', what: 'A round play button on every row.', why: 'You’re casting a voice, not a face (i-kai-3, i-maya-4). Synthesia’s avatar library (verified) has an inline play on every named card. Here play speaks your own hook, so you hear it in context.', against: 'Autoplaying four clips is heavy and noisy (the ref’s own warning). Play is tap-only, muted until asked, and labelled “Voice sample, not lip-synced”.' },
        { n: 3, tech: 'progressive-disclosure', what: '“Browse all” beside the primary opens every presenter in a drawer, filtered by language, voice, age and setting. The count is a placeholder: 4 of 240*.', why: 'Answers i-arjun-3 and i-arthur-4: you can now get past the AI’s four. Arcads (verified) keeps the shortlist as the default with the library one click behind it. q6 is assumed (a larger library); the number is a placeholder.', against: 'Big libraries cause choice overload. The drawer opens with the same tone filter set and can be cleared.' },
        { n: 4, tech: 'smart-default', what: 'Emma is pre-selected, and her reason starts with “Suggested:” in bold ink. Nothing else marks her out: no badge, no colour.', why: 'Agreed fix to a2: one rule for every AI default (hook, tone, presenter). The suggestion is pre-selected, named and given a reason, and is never something your plan locks. That ends the “quietly picks” complaint in i-elena-2.', against: 'Pre-selection anchors people. The tag stays on Emma if you pick someone else, so it’s easy to compare and go back. There’s no “recommended” banner.' },
        { n: 5, tech: 'instant-feedback', what: 'The stage now shows Emma’s still with the product inset and the hook caption, tagged “Draft still”. The first scene tile updates to her.', why: 'Meets the acceptance rule that from step 2 the preview shows something built from finished steps, and answers i-elena-1 (picking changed nothing outside the grid).', against: 'A still can look like the final quality. It’s tagged “Draft still”, and the footer says lip-sync and motion come in the final render (HeyGen ref).' },
        { n: 6, tech: 'chunking', what: 'Steps 1–3 fold to one line each, Product, Script and Tone, each with Edit.', why: 'Keeps what the critics praised (k-kai-1, k-jules-1) and leaves the open step room for four full rows in 800 px.', against: 'A fold can hide the knock-on effect of an edit. Changing tone shows an inline note that suggestions will refresh.' },
      ],
    },
    {
      id: 'review',
      name: 'Review & generate (step 5 of 5)',
      short: 'Review',
      C: ReviewScreen,
      changes: {
        added: [
          'A final step: the full script as Emma will say it, the cost against the balance, and one Generate.',
          'A free draft play-through on the stage (stills, voice sample, captions) before any credits are spent.',
          'A gate: Generate only unlocks once the draft has loaded, and says so.',
        ],
        changed: ['The cost moved from a footer card to beside the Generate button, with the balance worked out (placeholders).', 'The folded steps above double as the review list, each with Edit.'],
        kept: ['One primary per step; format and cost still on the stage strip.'],
      },
      pins: [
        { n: 1, tech: 'peak-end', what: 'The stage plays the draft: Emma, the product, captions, a playhead at 0:06 of 0:12, and scene 2 highlighted in the storyboard.', why: 'Answers i-arjun-1 (no view of the result before credits are spent). HeyGen (verified): be honest that a full preview isn’t possible, and offer stills and voice as the cheap stand-in. This is the moment people decide, so it gets the biggest surface.', against: 'Voice over stills can mislead. The top line says lip-sync and motion come in the final render.' },
        { n: 2, tech: 'one-primary', what: '“Generate · 15 credits*”: the only filled button, with the cost on it. “Back” is a text link.', why: 'Answers i-maya-2 and i-kai-6: the expensive action has a name, a place and a price. There’s no ghost Export in a top bar (agreed condition 5).', against: 'A price on the button can feel abrupt. The balance arithmetic sits directly above it, so it never arrives as a surprise.' },
        { n: 3, tech: 'proximity', what: 'Generating costs 15 credits*; Your balance 120* → 105*; “Charged when the render finishes. Cancel free until then.” All directly above the button.', why: 'Answers i-elena-4 and i-arthur-5 (the cost sat in a footer, far from the action) and the acceptance rule that cost sits next to the action. Kai’s Creatify ref: show totals before confirming.', against: 'Every number is a placeholder until q5 says when credits are charged. If previews cost credits, the draft falls back to stills only.' },
        { n: 4, tech: 'status-colour', what: 'A filled check with the words “Free draft loaded · Generate is ready”. Before that, the button reads “Generate · waiting for the draft” (see the phone screen).', why: 'Agreed condition 4: Generate stays disabled until the free draft has loaded, and says why. Icon plus words, so the state doesn’t depend on colour.', against: 'A slow draft service would hold people up. If the draft fails, the line becomes “Draft preview unavailable” and Generate can go ahead with that label shown.' },
        { n: 5, tech: 'reading-path', what: 'The four folded rows above (product, script, tone, Emma) read top to bottom as the review list, each with Edit, and end at the cost and the button.', why: 'A’s summary list, without a second copy of it: one container, as agreed (condition 8). The decision sits where the reading path ends.', against: 'Edit jumps away from Review. Each Edit returns here, and the copy says so.' },
        { n: 6, tech: 'size-hierarchy', what: 'The three script lines at 16 px, the largest text in the step after the title. The benefit line is shown as the user’s own words, not a made-up claim.', why: 'The acceptance rule: before export, the user sees and approves exactly what the presenter will say (i-maya-1, i-kai-5).', against: 'Long scripts would push the cost down. A 15 s ad has three lines, and the cap is four.' },
      ],
    },
    {
      id: 'result',
      name: 'Rendering → result',
      short: 'Result',
      C: ResultScreen,
      changes: {
        added: [
          'A result state: the rendered video on the stage, Export MP4 as the one primary, share link and captions as secondaries.',
          'A finished render log (Voice → Lip-sync → Scenes → Final) with a placeholder render time.',
          'Variants offered in place of a performance promise, with the total cost shown first.',
        ],
        changed: ['Export appears for the first time, here, on the result. Until now it was a disabled button in a top bar.'],
        kept: ['The same stage, frame and strip, so the made video sits exactly where the draft did.'],
      },
      pins: [
        { n: 1, tech: 'peak-end', what: '“Ready to export” in the 48 px display face, the only time that size appears, over “9:16 · 12 s · 15 credits* used · 105* left”.', why: 'The flow finally has an end (i-arjun-1). The end is what people remember, so it gets the largest type. The status line gives the receipt.', against: 'A big headline can turn into a slogan. This one only states what happened, and the video stays the biggest thing.' },
        { n: 2, tech: 'one-primary', what: '“Export MP4”, full column width, the only Burnt Orange. Copy share link and Captions (.srt) are outlined.', why: 'Agreed condition 5: Export exists only on the result. One loud action at the finish line matches every earlier step.', against: 'Some people want to share before they download. Share is one click away, outlined.' },
        { n: 3, tech: 'step-indicator', what: 'A render log with four segments: Voice, Lip-sync, Scenes, Final, each checked, “in about 2 min*”.', why: 'While rendering, the same bar fills by stage with “Cancel (no charge)” (A’s a5), so people can leave and come back. Here it shows as done.', against: 'The render time is a placeholder. A wrong estimate is worse than none, so it should show only once engineering gives a real number.' },
        { n: 4, tech: 'progressive-disclosure', what: '“Not sure which will work? Make 2 variants with Mei and Kwame… 30 credits* total, confirmed again before anything renders.”', why: 'Kai’s Creatify ref and i-kai-1’s fix: a test you can run takes the place of the made-up 40%. The multiplied cost is shown before anything happens (the ref’s own warning).', against: 'It might look like an upsell. It’s a quiet outlined button below the result, never a banner.' },
        { n: 5, tech: 'familiar-convention', what: 'Standard player controls in the frame: play, scrubber, captions, volume, full screen.', why: 'Scrubbing your own ad shouldn’t need learning. Arthur’s minority point holds, so this pin carries no evidential weight: the case for the result screen rests on the acceptance rules and the Creatify ref, not on the convention.', against: 'Controls cover the bottom of a 9:16 frame where captions live. They sit below the caption, never over it.' },
      ],
    },
    {
      id: 'narrow',
      name: 'Narrow width: stage peek, open step, sticky primary',
      short: 'Mobile',
      C: MobileScreen,
      changes: {
        added: ['The agreed stacking for narrow widths: a stage peek band at the top, the open step, and a sticky single primary.', 'The gate state: Generate disabled while the free draft builds, with the reason on the button.'],
        changed: ['Finished steps fold behind “Step n of 5” instead of showing as rows.'],
        kept: ['The same tokens, beats, line actions and placeholders as desktop.'],
      },
      pins: [
        { n: 1, tech: 'peek', what: 'A dark band at the top: the 9:16 frame at thumbnail size beside the three scene tiles, with the current line outlined.', why: 'Agreed condition 1 for narrow widths. The video never leaves the screen, so the differentiate intent still holds on a phone.', against: 'The band takes about a quarter of the height. It’s fixed at 196 px and opens full screen on tap.' },
        { n: 2, tech: 'reading-path', what: 'Under the band, only the open step: title, focused hook with its line actions, then the benefit slot.', why: 'Agreed stacking, second item. One step at a time keeps the phone readable, and Step 2 of 5 in the bar says how much is left (i-arjun-2).', against: 'Done steps are out of sight. “Step 2 of 5” opens the list with Edit.' },
        { n: 3, tech: 'one-primary', what: '“Continue to tone”, full width, pinned to the bottom edge.', why: 'Agreed stacking, third item: one sticky primary in thumb reach, the same single action as desktop.', against: 'The keyboard covers a sticky bar while you type. It hides while a field has focus.' },
        { n: 4, tech: 'signifier', what: 'A disabled “Generate · waiting for the draft” in muted Bone, with “Unlocks when the free draft has loaded.” under it, and the cost line directly above.', why: 'Agreed condition 4 in its closed state. The button itself says what’s missing, which fixes i-jules-4 and i-elena-3 (a pale Export with no reason).', against: 'Disabled buttons are often skipped by screen readers. The reason is real text, linked to the button.' },
        { n: 5, tech: 'motion-signal', what: 'In the peek: “Building draft preview · Scene 2 of 3 · free” with a filling bar.', why: 'Shows the gate is moving, not stuck, and that it costs nothing. Progress that visibly advances keeps people waiting.', against: 'Respect reduced motion: the bar steps forward without animating, and nothing loops.' },
      ],
    },
  ],
  handover: {
    served: [
      'Sequence: Product → Script → Tone → Presenter → Review in one container. One open step, one filled action per screen (Continue, then Generate, then Export), and Export only on the result.',
      'Infer: every AI suggestion carries its reason where it’s made (hook, tone, each presenter). AI edits land with Undo. The AI leaves the benefit line empty rather than guess. The insight panel and the 40% claim are gone.',
      'Differentiate: the user’s video is the biggest thing on every screen, on a full-height Espresso stage taking 800 of 1280 px. It fills up from product to script captions to Emma to the draft to the final render.',
      'Group: format (with Change), length (from the script), cost and balance sit in one strip under the stage. On Review the cost is repeated directly above Generate.',
      'All nine agreed conditions are applied: b1 proportions and narrow stacking; 3 beat tiles credited to Google Vids; Shorter / More casual / Rewrite / Redraft with Undo; the draft-before-Generate gate (open and closed states); no top-bar Export; q3 shown as “Change” with no platform step; one suggestion rule and one container; accent only on the primary; asterisked placeholders for 240, 120, 105, 15, 30 and 2 min.',
      'Visual system, decided now (Maya’s point): PREMIUM Bone · Espresso · Burnt Orange; Instrument Serif for display at 24 (phone) / 32 / 48 only; Instrument Sans for text at 12 / 14 / 16; tabular numbers; spacing 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48; flex and gap only.',
      'Chrome: the old sidebar is left out entirely, not restyled. The only chrome is a breadcrumb line (GenStudio / Projects / Untitled video, one noun throughout) and “Saved · just now” instead of Save Draft.',
    ],
    open: [
      'The template rule is only partly met (Arjun’s and Maya’s minority points). The screen no longer uses blue on white, sparkle badges, gradient waves, tinted card stacks or a slogan headline. But the app’s sidebar and identity are out of scope and were omitted, not redesigned, so the full product still has to be judged with its chrome.',
      'Elena’s point stands, and I agree with it: with the stage dominant and beats as tiles, the left column is effectively B’s structure holding A’s steps and caution. A’s five steps and Review are kept; B’s station count (4) is not.',
      'Kai’s point: the tiles mirror the script and aren’t directly editable. Descript-style text-as-timeline editing should be tested before it’s built.',
      'q1 is assumed: the AI drafts the hook and the call to action, the user writes the benefit, and everything is editable. If the script comes from somewhere else, step 2 changes.',
      'q3 is open: the strip shows “Change”. If only 9:16 is supported it reads “Fixed”, with no other change.',
      'q5 is open: every credit figure, the balance and the “charged when rendering finishes” line are placeholders. If previews cost credits, the draft and voice samples fall back to stills, and the gate needs rethinking.',
      'q4 needs nothing more: the 40% figure is removed and no other figure appears without a source.',
      'Names and voices for Mei, Kwame and Ada come from Direction A and are placeholders, as are the presenter reasons. Only “Emma” appears in the original. The photos are cropped from a 1892 px screenshot and look soft at stage size: they stand in for real poster frames.',
      'Not drawn: the Tone step (a2) is shown only folded. Its rule: a locked tone is never suggested, and the suggestion is pre-selected with its reason. Also not drawn: the Browse-all drawer, empty / error / permission states (analysis failed, draft failed, low balance, Pro presenter, render failed), and the in-progress rendering view. Each is specified in Direction A’s states.',
      'Contrast still to check in the browser: Instrument Sans needs to render with tabular figures, and the onStage2 grey on Espresso (about 6.6:1 by my calculation) should be confirmed with the Combos checker.',
    ],
  },
  components: [
    { component: 'stepper', verdict: 'adapt', reason: 'Five labelled segments with no numbers in circles. Done, current and next told apart by tone and bar height.' },
    { component: 'accordion', verdict: 'adapt', reason: 'The single step container: done rows fold to one line with Edit, one open step, next rows readable. State shows through marker and height, not fills.' },
    { component: 'inline-edit', verdict: 'reuse', reason: 'Each script line edits in place, with a visible focus ring.' },
    { component: 'ai-inline-edit', verdict: 'adapt', reason: 'Line-level Shorter / More casual / Rewrite, shown only on the focused line. Each lands with an inline Undo.' },
    { component: 'undo-bar', verdict: 'adapt', reason: 'Shrunk to an inline “Undo rewrite” on the line it changed, not a floating bar.' },
    { component: 'radio', verdict: 'adapt', reason: 'Presenter rows as a radio group: dot plus thicker border, photo, name, voice, reason and play.' },
    { component: 'video-player', verdict: 'adapt', reason: 'The 9:16 stage frame with draft, playing and final states, captions above the controls, and a draft / final tag.' },
    { component: 'drawer', verdict: 'reuse', reason: '“Browse all presenters” opens the full library with filters (not drawn).' },
    { component: 'filter-bar', verdict: 'reuse', reason: 'Language, voice, age and setting filters inside the drawer.' },
    { component: 'ai-usage', verdict: 'adapt', reason: 'Cost, balance and balance-after beside Generate, with placeholder figures and a q5 footnote.' },
    { component: 'progress', verdict: 'reuse', reason: 'The draft-building bar in the phone peek and the render log by stage.' },
    { component: 'success-state', verdict: 'adapt', reason: 'The result: “Ready to export”, a receipt line, Export MP4, then variants and re-render as next steps.' },
    { component: 'button', verdict: 'reuse', reason: 'One filled Burnt Orange primary per screen, outlined secondaries, underlined text links, and a disabled state that states its reason.' },
    { component: 'breadcrumbs', verdict: 'reuse', reason: 'GenStudio / Projects / Untitled video, one noun throughout (i-arjun-5).' },
    { component: 'wizard-footer', verdict: 'adapt', reason: 'On phones, the sticky bottom bar holding the single primary, with the cost line on Review.' },
    { component: 'tile', verdict: 'adapt', reason: 'Scene tile: a 9:16 thumbnail plus the beat’s number, label, timing and line, mirroring the script (Google Vids storyboard).' },
    { component: 'badge', verdict: 'adapt', reason: 'Placeholder figure: a dashed underline plus an asterisk tied to a footnote, for every number the PM hasn’t confirmed.' },
  ],
};
