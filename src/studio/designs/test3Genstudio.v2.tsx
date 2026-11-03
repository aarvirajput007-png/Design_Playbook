/**
 * Final design v2 · GenStudio "New video" builder · Direction A with B's stage, built by Jules.
 * The agreed conditions are the spec: a dominant dark 9:16 stage, script beats as scene tiles,
 * line-level AI actions with Undo, a free draft before the paid Generate, no ghost Export, q3 kept
 * open, one step container, the accent only on the single primary, placeholders for unknown figures.
 *
 * v2 answers design review round 1 (rv1-elena-*, rv1-arthur-*): Generate is gated on a complete script
 * as well as the draft, the empty / failed / rendering / redrafted states are drawn, Undo names its
 * action, one progress cue was dropped, and the stage imagery is treated honestly (see Picture).
 *
 * No brand kit: the screens carry their own tokens (below) and ignore k.
 * Palette: PREMIUM "Bone · Espresso · Burnt Orange" (premium-bone-orange).
 * Type: Instrument Serif (display, 24 phone / 32 / 48) + Instrument Sans (text, 12 / 14 / 16 / 20), tabular numbers.
 * Spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48. Flex and gap only, no margins, no absolute positioning.
 * Imagery: the product and presenter photos are cropped from the owner's 1892 × 1228 screenshot with CSS.
 * The sources are small (the product is 57 px), so v2 never shows them much above 1.5× on the stage:
 * the product stands small on a drawn tabletop, the presenter is a graded, feathered still inside a lit set.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Captions, Check, ChevronLeft, ChevronRight, Circle, CircleAlert, Download, Link2, LoaderCircle, Maximize2, Pause, Pencil, Play, RefreshCw, Search, TriangleAlert, Undo2, Volume2 } from 'lucide-react';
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
  onDisabled: '#6b5d53', // v2: ink2, 4.78:1 on #e6dfd2 (was #7a6c61, 3.82:1), rv1-elena-5 / rv1-arthur-9
  // sets the stills stand in (drawn, not photographed)
  wall: '#e9e5dd', // neutral, before a tone is chosen
  table: '#d3cbbe',
  tableEdge: '#c4baab',
};
/** "Luxury Cinematic": a warm, lit set; picking the tone in step 3 changes every still to this */
const WARM_SET = 'radial-gradient(130% 85% at 50% 30%, #8d735f 0%, #5d493c 52%, #32261f 100%)';
const GRADE = 'sepia(0.3) saturate(0.9) contrast(1.05) brightness(0.96)';

const DISPLAY = "'Instrument Serif', 'Source Serif 4', Georgia, serif";
const TEXT = "'Instrument Sans', 'Inter', system-ui, sans-serif";

const d = (size: 32 | 48 | 24, x?: CSSProperties): CSSProperties => ({ fontFamily: DISPLAY, fontSize: size, lineHeight: 1.05, fontWeight: 400, letterSpacing: '-0.01em', color: C.ink, ...x });
const t = (size: 12 | 14 | 16 | 20, x?: CSSProperties): CSSProperties => ({ fontFamily: TEXT, fontSize: size, lineHeight: size >= 16 ? 1.45 : 1.4, fontWeight: 400, color: C.ink, ...x });
const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' };
const row = (gap: number, x?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'row', gap, ...x });
const col = (gap: number, x?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...x });
const focusRing: CSSProperties = { outline: `2px solid ${C.ink}`, outlineOffset: 2 };
const ell: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };

/* ---------- crops from the owner's screenshot (1892 × 1228) ---------- */

type Box = [number, number, number, number];
const SHOT = '/studio/test3-genstudio.png';
const SRC_W = 1892;
const SRC_H = 1228;
const PRODUCT: Box = [423, 371, 57, 57];
const TEXTURE: Box = [437, 384, 26, 26]; // the cream and fabric around the bottle, for the benefit macro
const EMMA: Box = [426, 637, 178, 132]; // stops above the old "Emma" label chip
const MEI: Box = [632, 638, 176, 174];
const MEI_STAGE: Box = [632, 638, 176, 150];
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
/** background-only crop with an optional overlay gradient on top, for a box that also holds content */
function cropBg(b: Box, tw: number, th: number, overlay?: string): CSSProperties {
  const f = fit(b, tw, th);
  return overlay
    ? { backgroundImage: `${overlay}, url(${SHOT})`, backgroundSize: `100% 100%, ${f.size}`, backgroundPosition: `0 0, ${f.pos}`, backgroundRepeat: 'no-repeat' }
    : { backgroundImage: `url(${SHOT})`, backgroundSize: f.size, backgroundPosition: f.pos, backgroundRepeat: 'no-repeat' };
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

/** the stand-in for a line the user typed: plain ink, plus a small "Sample" tag (rv1-elena-1) */
const SAMPLE = 'Hydrates for 24 hours.';
function SampleTag({ dark }: { dark?: boolean }) {
  return <span style={{ padding: '0 6px', borderRadius: 4, border: `1px solid ${dark ? C.stageLine : C.line2}`, whiteSpace: 'nowrap', ...t(12, { color: dark ? C.onStage2 : C.ink2, lineHeight: 1.4 }) }}>Sample*</span>;
}
const SAMPLE_NOTE = '* Sample: stands in for the line the user types. It is not a claim we make for the product.';

function Primary({ children, icon, disabled, wide, pin, compact }: { children: ReactNode; icon?: ReactNode; disabled?: boolean; wide?: boolean; pin?: number; compact?: boolean }) {
  return (
    <span
      data-pin={pin}
      style={{
        ...row(8, { alignItems: 'center', justifyContent: 'center' }),
        height: 44,
        padding: compact ? '0 10px' : '0 20px',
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

function Quiet({ children, icon, dark, small, pin }: { children: ReactNode; icon?: ReactNode; dark?: boolean; small?: boolean; pin?: number }) {
  return (
    <span data-pin={pin} style={{ ...row(6, { alignItems: 'center' }), height: small ? 28 : 32, padding: small ? '0 10px' : '0 12px', borderRadius: 8, border: `1px solid ${dark ? C.stageLine : C.line2}`, whiteSpace: 'nowrap', flexShrink: 0, ...t(small ? 12 : 14, { fontWeight: 500, color: dark ? C.onStage : C.ink, lineHeight: 1 }) }}>
      {icon}
      {children}
    </span>
  );
}

function TextLink({ children, icon, dark, small, pin }: { children: ReactNode; icon?: ReactNode; dark?: boolean; small?: boolean; pin?: number }) {
  return (
    <span data-pin={pin} style={{ ...row(4, { alignItems: 'center' }), whiteSpace: 'nowrap', ...t(small ? 12 : 14, { fontWeight: small ? 600 : 500, color: dark ? C.onStage : C.ink, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: dark ? C.onStage2 : C.line2 }) }}>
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

/** a check: icon plus words, never colour alone */
function Check1({ ok, children, pin }: { ok: boolean; children: ReactNode; pin?: number }) {
  return (
    <span data-pin={pin} style={{ ...row(8, { alignItems: 'center' }), ...t(14, { fontWeight: 500 }) }}>
      {ok ? (
        <span style={{ width: 18, height: 18, borderRadius: 9, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Check size={11} color={C.bone} strokeWidth={3} />
        </span>
      ) : (
        <CircleAlert size={18} color={C.ink} strokeWidth={2} style={{ flexShrink: 0 }} />
      )}
      {children}
    </span>
  );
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
        <span style={t(14, { color: C.ink2, ...ell })}>{summary}</span>
      </span>
      <TextLink>Edit</TextLink>
    </div>
  );
}

function NextRow({ n, title, hint, last }: { n: number; title: string; hint?: string; last?: boolean }) {
  return (
    <div style={{ ...row(12, { alignItems: 'center' }), padding: '6px 16px', borderBottom: last ? undefined : `1px solid ${C.line}` }}>
      <Marker s="next" n={n} />
      <span style={t(14, { fontWeight: 500 })}>{title}</span>
      <span style={{ flex: 1 }} />
      {hint && <span style={t(12, { color: C.ink2 })}>{hint}</span>}
    </div>
  );
}

/** the open step. v2: no "Step n of 5" eyebrow on desktop; the ticks and the marker carry progress (rv1-elena-9, rv1-arthur-2) */
function Open({ n, title, help, children, last, flush }: { n: number; title: string; help: ReactNode; children: ReactNode; last?: boolean; flush?: boolean }) {
  return (
    <div style={{ ...col(16), padding: 20, borderBottom: last ? undefined : `1px solid ${C.line}` }}>
      <div style={row(12, { alignItems: 'flex-start' })}>
        <span style={{ display: 'flex', paddingTop: 6 }}>
          <Marker s="open" n={n} />
        </span>
        <div style={col(4, { flex: 1 })}>
          <span style={d(32)}>{title}</span>
          <span style={t(14, { color: C.ink2 })}>{help}</span>
        </div>
      </div>
      <div style={col(16, { paddingLeft: flush ? 0 : 34 })}>{children}</div>
    </div>
  );
}

/* ---------- the stage: stills ---------- */

/**
 * What a scene shows. Each beat gets its own framing (rv1-arthur-3):
 * product = the bottle on a tabletop, texture = a macro of the cream, endcard = product + "Shop now",
 * emma / mei = the presenter, slot = nothing yet.
 */
type Shot = 'product' | 'texture' | 'endcard' | 'emma' | 'mei' | 'slot';

function Scrubber({ at, playing, pct, full, light }: { at: string; playing?: boolean; pct: number; full?: boolean; light?: boolean }) {
  const fg = light ? C.onStage : '#1f1814';
  return (
    <div style={row(12, { alignItems: 'center' })}>
      <span style={{ width: 32, height: 32, borderRadius: 16, background: C.scrim, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {playing ? <Pause size={14} color={C.onStage} fill={C.onStage} /> : <Play size={14} color={C.onStage} fill={C.onStage} />}
      </span>
      <span style={t(12, { fontWeight: 600, color: fg, ...num, whiteSpace: 'nowrap' })}>{at} / 0:12</span>
      <span style={{ flex: 1, height: 3, borderRadius: 2, background: light ? 'rgba(245,241,232,0.25)' : 'rgba(31,24,20,0.22)', display: 'flex' }}>
        <span style={{ width: `${pct}%`, background: fg, borderRadius: 2 }} />
      </span>
      {full && (
        <span style={row(8, { alignItems: 'center' })}>
          <Captions size={16} color={fg} />
          <Volume2 size={16} color={fg} />
          <Maximize2 size={16} color={fg} />
        </span>
      )}
    </div>
  );
}

function Caption({ children, slot, light, size = 16 }: { children: ReactNode; slot?: boolean; light?: boolean; size?: 12 | 14 | 16 }) {
  const slotInk = light ? C.onStage : C.ink;
  return (
    <span style={{ alignSelf: 'center', maxWidth: '88%', padding: size === 12 ? '4px 8px' : '8px 12px', borderRadius: 8, background: slot ? 'transparent' : C.scrim, border: slot ? `1.5px dashed ${slotInk}` : undefined, textAlign: 'center', ...t(size, { fontWeight: 600, lineHeight: 1.3, color: slot ? slotInk : '#ffffff' }) }}>
      {children}
    </span>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span style={{ padding: '2px 6px', borderRadius: 4, background: C.scrim, whiteSpace: 'nowrap', ...t(12, { fontWeight: 600, color: C.onStage, lineHeight: 1.3 }), ...num }}>{children}</span>;
}

/** the bottle, small, with its grey photo backdrop multiplied into the set so only the bottle reads */
const FEATHER = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 52%, rgba(0,0,0,0) 100%)';
function Bottle({ s, warm, feather }: { s: number; warm?: boolean; feather?: boolean }) {
  const sit = 'radial-gradient(ellipse 58% 80% at 50% 78%, #000 60%, rgba(0,0,0,0) 100%)'; // fades top and sides, keeps the base on the table
  const m: CSSProperties = feather ? { WebkitMaskImage: sit, maskImage: sit } : {};
  return <span style={crop(PRODUCT, s, s, { borderRadius: 4, mixBlendMode: 'multiply', filter: warm ? GRADE : undefined, ...m })} />;
}

/** a presenter still: graded, feathered into the set, never scaled past about 1.5× its source */
function Portrait({ who, w, dim }: { who: 'emma' | 'mei'; w: number; dim?: boolean }) {
  const b = who === 'emma' ? EMMA : MEI_STAGE;
  const h = Math.round((w * b[3]) / b[2]);
  return <span style={crop(b, w, h, { filter: `${GRADE} brightness(${dim ? 0.5 : 1.22})`, mixBlendMode: 'multiply', WebkitMaskImage: FEATHER, maskImage: FEATHER })} />;
}

/** the user's video, in a 9:16 frame */
function Frame({
  shot,
  w,
  warm,
  caption,
  slot,
  at = '0:00',
  pct = 0,
  playing,
  full,
  tag = 'Draft',
  pin,
  status,
}: {
  shot: 'product' | 'emma' | 'mei';
  w: number;
  warm?: boolean;
  caption?: ReactNode;
  slot?: boolean;
  at?: string;
  pct?: number;
  playing?: boolean;
  full?: boolean;
  tag?: string;
  pin?: number;
  /** replaces caption and scrubber, and dims the picture (rendering) */
  status?: ReactNode;
}) {
  const h = Math.round((w * 16) / 9);
  const person = shot !== 'product';
  const dim: CSSProperties = status ? { filter: 'brightness(0.42) saturate(0.6)' } : {};
  const bottom = (
    <div style={{ ...col(12), padding: 16 }}>
      {person && !status && (
        <span style={row(0)}>
          <span style={{ display: 'flex', borderRadius: 8, border: `2px solid ${C.onStage}`, overflow: 'hidden', background: C.wall }}>
            <span style={crop(PRODUCT, 52, 52)} />
          </span>
        </span>
      )}
      {status ?? (
        <>
          <Caption slot={slot} light={warm}>
            {caption}
          </Caption>
          <Scrubber at={at} pct={pct} playing={playing} full={full} light={warm} />
        </>
      )}
    </div>
  );
  return (
    <div data-pin={pin} style={{ ...col(0), width: w, height: h, borderRadius: 16, background: warm ? WARM_SET : C.wall, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ ...row(8, { alignItems: 'center' }), padding: 12 }}>
        <Chip>{tag}</Chip>
        <span style={{ flex: 1 }} />
        <Chip>9:16</Chip>
      </div>
      {person ? (
        <>
          <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Portrait who={shot} w={Math.round(w * 0.8)} dim={!!status} />
          </div>
          {bottom}
        </>
      ) : (
        <>
          <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', ...dim }}>
            <Bottle s={Math.round(w * 0.3)} warm={warm} feather />
          </div>
          <div style={{ ...col(0), background: warm ? 'rgba(20,14,11,0.45)' : C.table, borderTop: `2px solid ${warm ? 'rgba(20,14,11,0.6)' : C.tableEdge}`, paddingTop: 48 }}>{bottom}</div>
        </>
      )}
    </div>
  );
}

/** a scene thumbnail, 9:16, with the beat's own framing and its caption at thumbnail size */
function MiniThumb({ shot, w = 72, cap, warm, dimmed, building }: { shot: Shot; w?: number; cap?: string; warm?: boolean; dimmed?: boolean; building?: boolean }) {
  const h = Math.round((w * 16) / 9);
  const base: CSSProperties = { ...col(0), width: w, height: h, borderRadius: 8, overflow: 'hidden', flexShrink: 0, justifyContent: 'flex-end' };
  if (shot === 'slot')
    return (
      <span style={{ ...base, justifyContent: 'center', alignItems: 'center', border: `1.5px dashed ${C.onStage2}` }}>
        <Pencil size={16} color={C.onStage2} />
      </span>
    );
  if (building)
    return (
      <span style={{ ...base, background: `repeating-linear-gradient(135deg, ${C.stageLine} 0 8px, #3a2e26 8px 16px)`, justifyContent: 'center', alignItems: 'center' }}>
        <LoaderCircle size={w < 40 ? 12 : 16} color={C.onStage2} />
      </span>
    );
  const capEl = cap && w >= 56 ? <span style={{ margin: 0, padding: '2px 4px', background: C.scrim, textAlign: 'center', ...t(12, { fontWeight: 600, color: '#ffffff', lineHeight: 1.3 }), ...ell }}>{cap}</span> : null;
  const fx: CSSProperties = dimmed ? { filter: 'brightness(0.55)' } : {};
  if (shot === 'emma' || shot === 'mei') {
    const b = shot === 'emma' ? EMMA : MEI;
    return <span style={{ ...base, ...cropBg(b, w, h), filter: dimmed ? 'brightness(0.55)' : warm ? GRADE : undefined }}>{capEl}</span>;
  }
  if (shot === 'texture')
    return <span style={{ ...base, ...cropBg(TEXTURE, w, h, warm ? 'linear-gradient(180deg, rgba(141,115,95,0.35), rgba(50,38,31,0.5))' : undefined), filter: `blur(0.4px) ${dimmed ? 'brightness(0.55)' : ''}` }}>{capEl}</span>;
  if (shot === 'endcard')
    return (
      <span style={{ ...base, background: warm ? WARM_SET : C.ink, ...fx }}>
        <span style={col(6, { flex: 1, alignItems: 'center', justifyContent: 'center' })}>
          <span style={{ display: 'flex', borderRadius: 4, overflow: 'hidden' }}>
            <span style={crop(PRODUCT, Math.round(w * 0.42), Math.round(w * 0.42), { filter: warm ? GRADE : undefined })} />
          </span>
          {w >= 56 && <span style={{ padding: '2px 8px', borderRadius: 10, background: C.onStage, ...t(12, { fontWeight: 600, color: C.ink, lineHeight: 1.3 }), whiteSpace: 'nowrap' }}>Shop now</span>}
        </span>
      </span>
    );
  return (
    <span style={{ ...base, background: warm ? WARM_SET : C.wall, ...fx }}>
      <span style={col(0, { flex: 1, alignItems: 'center', justifyContent: 'flex-end' })}>
        <Bottle s={Math.round(w * 0.5)} warm={warm} />
      </span>
      <span style={{ ...col(0), height: Math.round(h * 0.3), background: warm ? 'rgba(20,14,11,0.45)' : C.table, borderTop: `1px solid ${warm ? 'rgba(20,14,11,0.6)' : C.tableEdge}`, justifyContent: 'flex-end' }}>{capEl}</span>
    </span>
  );
}

interface BeatTile {
  n: number;
  label: string;
  time: string;
  text: ReactNode;
  cap?: string;
  shot: Shot;
  note?: ReactNode;
  building?: boolean;
  dimmed?: boolean;
}

function Tile({ b, active, warm }: { b: BeatTile; active?: boolean; warm?: boolean }) {
  return (
    <div style={{ ...row(16, { alignItems: 'center' }), padding: 12, borderRadius: 12, border: `1.5px solid ${active ? C.onStage : C.stageLine}` }}>
      <MiniThumb shot={b.shot} cap={b.cap} warm={warm} building={b.building} dimmed={b.dimmed} />
      <div style={col(4, { flex: 1, minWidth: 0 })}>
        <span style={row(8, { alignItems: 'baseline' })}>
          <span style={t(12, { fontWeight: 600, color: C.onStage, ...num })}>
            {b.n} · {b.label}
          </span>
          <span style={t(12, { color: C.onStage2, ...num })}>{b.time}</span>
        </span>
        <span style={t(16, { color: b.shot === 'slot' ? C.onStage2 : C.onStage })}>{b.text}</span>
        {b.note && <span style={{ ...row(6, { alignItems: 'center' }), ...t(12, { color: C.onStage2 }) }}>{b.note}</span>}
      </div>
    </div>
  );
}

const HOOK = 'Glass skin in 15 seconds? Here’s the one step I don’t skip.';
const CTA = 'Tap Shop Now to try Luxe Serum.';
const HOOK_R = 'One step to glass skin? This is the one I reach for.';
const CTA_R = 'Try Luxe Serum. Tap Shop Now.';
const SLOT = 'Your key benefit, in your words';

/** the three beats. benefit: 'slot' (empty) or 'sample' (the user's line, a marked stand-in) */
function beats({ hook, benefit, hookText = HOOK, ctaText = CTA }: { hook: Shot; benefit: 'slot' | 'sample'; hookText?: string; ctaText?: string }): BeatTile[] {
  return [
    { n: 1, label: 'Hook', time: '0–5 s', text: hookText, cap: hookText, shot: hook },
    benefit === 'slot'
      ? { n: 2, label: 'Benefit', time: '5–9 s', text: SLOT, shot: 'slot', note: 'Waiting for your line' }
      : {
          n: 2,
          label: 'Benefit',
          time: '5–9 s',
          text: (
            <span style={row(8, { alignItems: 'center', flexWrap: 'wrap' })}>
              {SAMPLE} <SampleTag dark />
            </span>
          ),
          cap: SAMPLE,
          shot: 'texture',
        },
    { n: 3, label: 'Call to action', time: '9–12 s', text: ctaText, cap: 'Shop now', shot: 'endcard' },
  ];
}

function OutputStrip({ cost = 'Cost at generate', costVal = '15 credits', bal = '120', format = 'Change', len = 'about 12 s', lenLabel = 'Length, from the script', pin, note }: { cost?: string; costVal?: string; bal?: ReactNode; format?: string; len?: string; lenLabel?: string; pin?: number; note?: string }) {
  const cell = (label: string, value: ReactNode) => (
    <div style={col(4, { flex: 1, paddingLeft: 16, borderLeft: `1px solid ${C.stageLine}` })}>
      <span style={t(12, { color: C.onStage2 })}>{label}</span>
      <span style={{ ...row(8, { alignItems: 'baseline' }), ...t(16, { color: C.onStage, ...num }) }}>{value}</span>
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
      <span style={t(12, { color: C.onStage2 })}>{note ?? '* Placeholder until the PM confirms pricing and when credits are charged (q5). Previews and voice samples are assumed free.'}</span>
    </div>
  );
}

function StageTop({ title, note, right }: { title: string; note: ReactNode; right?: ReactNode }) {
  return (
    <div style={row(16, { alignItems: 'center', minHeight: 32 })}>
      <span style={row(8, { alignItems: 'baseline', minWidth: 0 })}>
        <span style={t(14, { fontWeight: 600, color: C.onStage, whiteSpace: 'nowrap' })}>{title}</span>
        <span style={t(14, { color: C.onStage2, whiteSpace: 'nowrap' })}>{note}</span>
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
      <div style={{ ...col(16), width: LEFT_W, flexShrink: 0, padding: '20px 32px', overflow: 'hidden' }}>{left}</div>
      <div data-pin={stagePin} style={{ ...col(24), flex: 1, background: C.stage, padding: 32, overflow: 'hidden' }}>
        {stage}
      </div>
    </div>
  );
}

function Storyboard({ items, active, header, footer, pin, warm }: { items: BeatTile[]; active?: number; header: ReactNode; footer?: ReactNode; pin?: number; warm?: boolean }) {
  return (
    <div data-pin={pin} style={col(16, { flex: 1, minWidth: 0, justifyContent: 'center' })}>
      {header}
      {items.map((b) => (
        <Tile key={b.n} b={b} active={active === b.n} warm={warm} />
      ))}
      {footer}
    </div>
  );
}

const SbHead = ({ title, note }: { title: string; note: ReactNode }) => (
  <span style={row(8, { alignItems: 'baseline' })}>
    <span style={t(14, { fontWeight: 600, color: C.onStage, whiteSpace: 'nowrap' })}>{title}</span>
    <span style={t(14, { color: C.onStage2, ...num })}>{note}</span>
  </span>
);

/* ---------- 1 · Script & hook ---------- */

function Beat({ label, time, children, focused, pin, aside }: { label: string; time: string; children: ReactNode; focused?: boolean; pin?: number; aside?: ReactNode }) {
  return (
    <div data-pin={pin} style={{ ...col(4), padding: '10px 12px', borderRadius: 8, background: focused ? C.bone : undefined, ...(focused ? focusRing : {}) }}>
      <span style={row(8, { alignItems: 'center', minHeight: 18 })}>
        <span style={t(12, { fontWeight: 600, color: C.ink2, whiteSpace: 'nowrap' })}>{label}</span>
        <span style={t(12, { color: C.ink2, ...num, whiteSpace: 'nowrap' })}>{time}</span>
        <span style={{ flex: 1 }} />
        {aside}
      </span>
      {children}
    </div>
  );
}

/** one history for a line: Undo names the last action, the arrows step through this line's versions */
function LineHistory({ action, at, of, pin }: { action: string; at: number; of: number; pin?: number }) {
  const arrow = (on: boolean, left: boolean) => (left ? <ChevronLeft size={14} color={on ? C.ink : C.line2} /> : <ChevronRight size={14} color={on ? C.ink : C.line2} />);
  return (
    <span data-pin={pin} style={row(12, { alignItems: 'center' })}>
      <TextLink small icon={<Undo2 size={12} />}>
        Undo {action}
      </TextLink>
      <span style={{ ...row(2, { alignItems: 'center' }), ...t(12, { color: C.ink2, ...num, whiteSpace: 'nowrap' }) }}>
        {arrow(at > 1, true)}
        {at} of {of}
        {arrow(at < of, false)}
      </span>
    </span>
  );
}

function ScriptScreen() {
  return (
    <Shell
      stagePin={1}
      left={
        <>
          <Crumbs />
          <Ticks cur={2} pin={5} />
          <Stack>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <Open n={2} title="What they’ll say" help="Edit any line. Nothing renders until step 5.">
              <div style={col(4)}>
                <Beat label="1 · Hook" time="0–5 s" focused aside={<LineHistory pin={3} action="rewrite" at={2} of={2} />}>
                  <span style={t(16)}>{HOOK}</span>
                  <span style={t(12, { color: C.ink2 })}>Suggested: a question opener suits a 15 s vertical ad</span>
                  <span style={row(8, { alignItems: 'center', paddingTop: 4 })}>
                    <Quiet small>Shorter</Quiet>
                    <Quiet small>More casual</Quiet>
                    <Quiet small>Rewrite</Quiet>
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
              <div style={col(8)}>
                <div style={row(12, { alignItems: 'center' })}>
                  <Quiet small pin={7} icon={<RefreshCw size={12} />}>
                    Redraft AI lines
                  </Quiet>
                  <span style={{ flex: 1 }} />
                  <Primary pin={6} icon={<ArrowRight size={16} />}>
                    Continue to tone
                  </Primary>
                </div>
                <div style={row(12, { alignItems: 'flex-start' })}>
                  <span style={t(12, { color: C.ink2, width: 140 })}>Your written lines stay.</span>
                  <span style={{ flex: 1 }} />
                  <span style={t(12, { color: C.ink2, textAlign: 'right', width: 180 })}>1 line still needs your words, you can finish it later</span>
                </div>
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
            <Frame pin={9} shot="product" w={FRAME_W} caption={HOOK} />
            <Storyboard
              pin={2}
              items={beats({ hook: 'product', benefit: 'slot' })}
              active={1}
              header={<SbHead title="Storyboard" note="3 scenes, one per line of your script" />}
              footer={<span style={t(12, { color: C.onStage2 })}>Tiles change as you type. Your presenter appears in step 4.</span>}
            />
          </div>
          <OutputStrip pin={8} />
        </>
      }
    />
  );
}

/* ---------- 2 · Script after Redraft AI lines ---------- */

function RedraftScreen() {
  const tag = (s: string) => <span style={t(12, { color: C.ink2, whiteSpace: 'nowrap' })}>{s}</span>;
  return (
    <Shell
      left={
        <>
          <Crumbs />
          <Ticks cur={2} />
          <Stack>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <Open n={2} title="What they’ll say" help="Edit any line. Nothing renders until step 5.">
              <div data-pin={1} style={{ ...row(12, { alignItems: 'center' }), padding: '10px 12px', borderRadius: 8, border: `1px solid ${C.line2}` }}>
                <RefreshCw size={16} color={C.ink} style={{ flexShrink: 0 }} />
                <span style={col(0, { flex: 1, minWidth: 0 })}>
                  <span style={t(14, { fontWeight: 600 })}>Redrafted 2 lines</span>
                  <span style={t(12, { color: C.ink2 })}>Hook and call to action. Yours was kept.</span>
                </span>
                <TextLink small icon={<Undo2 size={12} />}>
                  Undo redraft
                </TextLink>
              </div>
              <div style={col(4)}>
                <Beat label="1 · Hook" time="0–5 s" aside={tag('Redrafted')}>
                  <span style={t(16)}>{HOOK_R}</span>
                </Beat>
                <Beat label="2 · Benefit" time="5–9 s" pin={2} aside={<span style={t(12, { fontWeight: 600, whiteSpace: 'nowrap' })}>Your line · kept</span>}>
                  <span data-pin={3} style={row(8, { alignItems: 'center' })}>
                    <span style={t(16)}>{SAMPLE}</span>
                    <SampleTag />
                  </span>
                </Beat>
                <Beat label="3 · Call to action" time="9–12 s" aside={tag('Redrafted')}>
                  <span style={t(16)}>{CTA_R}</span>
                </Beat>
              </div>
              <div style={col(8)}>
                <div style={row(12, { alignItems: 'center' })}>
                  <Quiet small icon={<RefreshCw size={12} />}>
                    Redraft AI lines
                  </Quiet>
                  <span style={{ flex: 1 }} />
                  <Primary pin={5} icon={<ArrowRight size={16} />}>
                    Continue to tone
                  </Primary>
                </div>
                <span style={t(12, { color: C.ink2 })}>Your written lines stay.</span>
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
            <Frame shot="product" w={FRAME_W} caption={HOOK_R} />
            <Storyboard
              pin={4}
              items={beats({ hook: 'product', benefit: 'sample', hookText: HOOK_R, ctaText: CTA_R })}
              header={<SbHead title="Storyboard" note="Scenes 1 and 3 redrafted" />}
              footer={<span style={t(12, { color: C.onStage2 })}>Each scene has its own shot: the bottle, a close-up of the texture, the end card.</span>}
            />
          </div>
          <OutputStrip note={`* Placeholder until the PM confirms pricing (q5). Sample: stands in for the line the user types; not a claim we make.`} />
        </>
      }
    />
  );
}

/* ---------- 3 · Presenter & voice ---------- */

const PRESENTERS: { name: string; voice: string; why: string; box: Box }[] = [
  { name: 'Emma', voice: 'English (UK) · calm, warm', why: 'Soft, even light, like your studio shot', box: EMMA },
  { name: 'Mei', voice: 'English (US) · measured', why: 'Slow, measured delivery suits cinematic', box: MEI },
  { name: 'Kwame', voice: 'English (US) · bright, casual', why: 'Warmer, if you want it less formal', box: KWAME },
  { name: 'Ada', voice: 'English (NG) · friendly', why: 'Relaxed, for a routine-style hook', box: ADA },
];

function PresenterRow({ p, on, previewing, pinWhy, pinPlay, pinPick }: { p: (typeof PRESENTERS)[number]; on?: boolean; previewing?: boolean; pinWhy?: number; pinPlay?: number; pinPick?: number }) {
  return (
    <div data-pin={pinPick} style={{ ...row(12, { alignItems: 'center' }), padding: 8, borderRadius: 10, border: on ? `1.5px solid ${C.ink}` : `1px solid ${C.line}`, background: on ? C.bone : C.paper }}>
      <span style={{ width: 18, height: 18, borderRadius: 9, border: `1.5px solid ${on ? C.ink : C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {on && <span style={{ width: 8, height: 8, borderRadius: 4, background: C.ink }} />}
      </span>
      <span style={crop(p.box, 48, 48, { borderRadius: 8 })} />
      <div data-pin={pinWhy} style={col(0, { flex: 1, minWidth: 0 })}>
        <span style={row(8, { alignItems: 'baseline' })}>
          <span style={t(16, { fontWeight: 600 })}>{p.name}</span>
          <span style={t(12, { color: C.ink2, ...ell })}>{previewing ? 'Previewing · not selected' : p.voice}</span>
        </span>
        <span style={t(14, { color: C.ink })}>
          {on && <span style={{ fontWeight: 600 }}>Suggested: </span>}
          {p.why}
        </span>
      </div>
      <span data-pin={pinPlay} style={{ width: 32, height: 32, borderRadius: 16, border: `1px solid ${previewing ? C.ink : C.line2}`, background: previewing ? C.ink : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {previewing ? <Pause size={12} color={C.bone} fill={C.bone} /> : <Play size={12} color={C.ink} fill={C.ink} />}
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
          <Stack pin={7}>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <DoneRow n={2} title="Script" summary="“Glass skin in 15 seconds?…” · 3 lines" />
            <DoneRow n={3} title="Tone" summary="Luxury Cinematic · suggested" />
            <Open
              n={4}
              title="Who says it"
              flush
              help={
                <>
                  Cast for your tone and script · 4 of <Ph>240</Ph>. Play previews; it doesn’t select.
                </>
              }
            >
              <div style={col(4)}>
                {PRESENTERS.map((p, i) => (
                  <PresenterRow key={p.name} p={p} on={i === 0} previewing={i === 1} pinWhy={i === 2 ? 1 : undefined} pinPlay={i === 1 ? 2 : undefined} pinPick={i === 0 ? 4 : undefined} />
                ))}
              </div>
              <div style={row(12, { alignItems: 'center' })}>
                <span data-pin={3} style={{ display: 'flex' }}>
                  <TextLink icon={<Search size={14} />}>Browse all</TextLink>
                </span>
                <span style={{ flex: 1 }} />
                <Primary icon={<ArrowRight size={16} />}>Continue with Emma</Primary>
              </div>
            </Open>
            <NextRow n={5} title="Review & generate" last />
          </Stack>
        </>
      }
      stage={
        <>
          <StageTop
            title="Previewing Mei"
            note="Emma is selected"
            right={
              <span data-pin={5} style={row(8, { alignItems: 'center' })}>
                <Quiet dark icon={<Pause size={14} />}>
                  Hear the hook in Mei’s voice
                </Quiet>
                <Quiet dark>Use Mei</Quiet>
              </span>
            }
          />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame pin={6} shot="mei" warm w={FRAME_W} caption={HOOK} tag="Preview · Mei" playing at="0:02" pct={17} />
            <Storyboard
              warm
              items={beats({ hook: 'mei', benefit: 'slot' })}
              active={1}
              header={<SbHead title="Storyboard" note="Mei in scene 1, preview only" />}
              footer={<span style={t(12, { color: C.onStage2 })}>Voice sample, not lip-synced. Lip-sync and motion come in the final render. Luxury Cinematic sets the warm light.</span>}
            />
          </div>
          <OutputStrip />
        </>
      }
    />
  );
}

/* ---------- 4 · Review & generate: a line is still empty ---------- */

function ReviewScreen() {
  const line = (n: number, children: ReactNode) => (
    <span style={row(12, { alignItems: 'baseline' })}>
      <span style={t(12, { color: C.ink2, fontWeight: 600, width: 12, ...num, flexShrink: 0 })}>{n}</span>
      <span style={t(16)}>{children}</span>
    </span>
  );
  return (
    <Shell
      stagePin={5}
      left={
        <>
          <Crumbs />
          <Ticks cur={5} />
          <Stack pin={6}>
            <DoneRow n={1} title="Product" thumb={PRODUCT} summary="Luxe Serum Bottle.png · Skincare, Glass, Minimalist" />
            <DoneRow n={2} title="Script" summary="2 of 3 lines written" />
            <DoneRow n={3} title="Tone" summary="Luxury Cinematic" />
            <DoneRow n={4} title="Presenter" thumb={EMMA} summary="Emma · English (UK), calm" />
            <Open n={5} title="Review and generate" help="Check what Emma will say. Each Edit returns here." last flush>
              <div style={col(8)}>
                {line(1, HOOK)}
                <div data-pin={4} style={row(12, { alignItems: 'flex-start' })}>
                  <span style={t(12, { color: C.ink2, fontWeight: 600, width: 12, ...num, paddingTop: 2, flexShrink: 0 })}>2</span>
                  <div style={col(4, { flex: 1 })}>
                    <span style={t(12, { fontWeight: 600 })}>Benefit line is empty</span>
                    <span style={{ padding: '6px 12px', borderRadius: 8, border: `1.5px dashed ${C.line2}`, ...t(16, { color: C.ink2 }), ...focusRing }}>Type your key benefit here</span>
                    <span style={t(12, { color: C.ink2 })}>Or write it in the Script step. We won’t guess claims for you.</span>
                  </div>
                </div>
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
              <div data-pin={1} style={row(20, { alignItems: 'center' })}>
                <Check1 ok>Free draft loaded</Check1>
                <Check1 ok={false}>1 line still empty</Check1>
              </div>
              <div style={row(16, { alignItems: 'center' })}>
                <TextLink>Back</TextLink>
                <span style={{ flex: 1 }} />
                <Primary pin={2} disabled>
                  Generate · add your benefit line
                </Primary>
              </div>
            </Open>
          </Stack>
        </>
      }
      stage={
        <>
          <StageTop title="Draft preview" note="Stills with Emma’s voice sample · free" right={<span style={t(12, { color: C.onStage2 })}>Lip-sync and motion come in the final render</span>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame shot="emma" warm w={FRAME_W} caption="Benefit line is empty" slot at="0:06" pct={50} playing tag="Draft · playing" />
            <Storyboard
              warm
              items={beats({ hook: 'emma', benefit: 'slot' }).map((b) => (b.n === 2 ? { ...b, note: 'Silent in the draft until you write it' } : b))}
              active={2}
              header={<SbHead title="Playing scene 2 of 3" note="0:06 of 0:12" />}
              footer={<span style={t(12, { color: C.onStage2 })}>Play it through as often as you like; drafts don’t use credits.*</span>}
            />
          </div>
          <OutputStrip />
        </>
      }
    />
  );
}

/* ---------- 5 · Rendering (after Generate) ---------- */

type Seg = 'done' | 'now' | 'wait';
function RenderLog({ segs, pin }: { segs: [string, Seg][]; pin?: number }) {
  return (
    <div data-pin={pin} style={col(8)}>
      <div style={row(4)}>
        {segs.map(([s, st]) => (
          <span key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: st === 'wait' ? C.line : C.line2, display: 'flex' }}>
            <span style={{ width: st === 'done' ? '100%' : st === 'now' ? '55%' : '0%', background: C.ink, borderRadius: 2 }} />
          </span>
        ))}
      </div>
      <div style={row(4)}>
        {segs.map(([s, st]) => (
          <span key={s} style={{ flex: 1, ...row(4, { alignItems: 'center' }), ...t(12, { color: st === 'wait' ? C.ink2 : C.ink, fontWeight: st === 'now' ? 600 : 400 }) }}>
            {st === 'done' ? <Check size={12} strokeWidth={3} /> : st === 'now' ? <LoaderCircle size={12} /> : <Circle size={10} color={C.ink2} />}
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function RenderingScreen() {
  const line = (n: number, children: ReactNode) => (
    <span style={row(12, { alignItems: 'baseline' })}>
      <span style={t(12, { color: C.ink2, fontWeight: 600, width: 12, ...num, flexShrink: 0 })}>{n}</span>
      <span style={{ ...row(8, { alignItems: 'center', flexWrap: 'wrap' }), ...t(14) }}>{children}</span>
    </span>
  );
  return (
    <Shell
      left={
        <>
          <Crumbs saved="Saving to Projects" />
          <Ticks cur={5} />
          <Stack>
            <div style={{ ...col(20), padding: 20 }}>
              <div style={col(4)}>
                <span style={d(32)}>Rendering your video</span>
                <span style={t(14, { color: C.ink2 })}>
                  About <Ph>2 min</Ph> left. You can leave, we’ll save it to Projects.
                </span>
              </div>
              <RenderLog
                pin={1}
                segs={[
                  ['Voice', 'done'],
                  ['Lip-sync', 'done'],
                  ['Scenes', 'now'],
                  ['Final', 'wait'],
                ]}
              />
              <span style={t(14, { fontWeight: 500, ...num })}>Scenes · rendering scene 2 of 3</span>
              <div data-pin={4} style={{ ...col(8), paddingTop: 16, borderTop: `1px solid ${C.line}` }}>
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { color: C.ink2, flex: 1 })}>Charged when it finishes</span>
                  <span style={t(16, { fontWeight: 600 })}>
                    <Ph>15 credits</Ph>
                  </span>
                </span>
                <span style={row(8, { alignItems: 'baseline' })}>
                  <span style={t(14, { color: C.ink2, flex: 1 })}>Your balance until then</span>
                  <span style={t(16, num)}>
                    <Ph>120</Ph>
                  </span>
                </span>
              </div>
              <div data-pin={6} style={row(16, { alignItems: 'center' })}>
                <TextLink pin={2}>Cancel · no charge</TextLink>
                <span style={{ flex: 1 }} />
                <Quiet>Go to Projects</Quiet>
              </div>
            </div>
            <div data-pin={5} style={{ ...col(8), padding: '16px 20px', borderTop: `1px solid ${C.line}` }}>
              <span style={t(12, { fontWeight: 600, color: C.ink2 })}>What Emma is saying</span>
              {line(1, HOOK)}
              {line(
                2,
                <>
                  {SAMPLE} <SampleTag />
                </>,
              )}
              {line(3, CTA)}
            </div>
          </Stack>
          <span style={{ flex: 1 }} />
          <span style={t(12, { color: C.ink2 })}>* Placeholder until the PM confirms pricing, charging (q5) and render time. {SAMPLE_NOTE.slice(2)}</span>
        </>
      }
      stage={
        <>
          <StageTop title="Rendering" note="Scene 2 of 3" right={<span style={t(12, { color: C.onStage2 })}>Draft shown dimmed until the final is ready</span>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame
              pin={3}
              shot="emma"
              warm
              w={FRAME_W}
              tag="Rendering"
              status={
                <div style={{ ...col(8), padding: 12, borderRadius: 8, background: C.scrim }}>
                  <span style={{ ...row(8, { alignItems: 'center' }), ...t(14, { fontWeight: 600, color: C.onStage, ...num }) }}>
                    <LoaderCircle size={14} color={C.onStage} />
                    Rendering scene 2 of 3
                  </span>
                  <span style={{ height: 3, borderRadius: 2, background: C.stageLine, display: 'flex' }}>
                    <span style={{ width: '55%', borderRadius: 2, background: C.onStage }} />
                  </span>
                </div>
              }
            />
            <Storyboard
              warm
              items={beats({ hook: 'emma', benefit: 'sample' }).map((b) =>
                b.n === 1
                  ? { ...b, note: (<><Check size={12} strokeWidth={3} /> Rendered</>) }
                  : b.n === 2
                    ? { ...b, building: true, note: (<><LoaderCircle size={12} /> Rendering now</>) }
                    : { ...b, dimmed: true, note: 'Waiting' },
              )}
              active={2}
              header={<SbHead title="Scenes" note="filling in as they render" />}
            />
          </div>
          <OutputStrip format="Set" cost="Charged when done" bal="120" note="* Placeholder until the PM confirms pricing and when credits are charged (q5). Cancel before the end and nothing is charged." />
        </>
      }
    />
  );
}

/* ---------- 6 · Result ---------- */

function ResultScreen() {
  const stage = (s: string) => (
    <span key={s} style={{ ...row(4, { alignItems: 'center' }), ...t(12, { color: C.ink2 }) }}>
      <Check size={12} color={C.ink2} strokeWidth={3} />
      {s}
    </span>
  );
  return (
    <Shell
      left={
        <>
          <Crumbs saved="Rendered · in Projects" />
          <span data-pin={3} style={row(8, { alignItems: 'center' })}>
            <TextLink icon={<ChevronLeft size={14} />}>Back to edit</TextLink>
          </span>
          <Stack>
            <div style={{ ...col(24), padding: '48px 20px 20px' }}>
              <div data-pin={1} style={col(8)}>
                <span style={d(48)}>Ready to export</span>
                <span style={t(14, { color: C.ink2 })}>
                  Untitled video · 9:16 · 12 s · <Ph>15 credits</Ph> used · <Ph>105</Ph> left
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
                <span style={t(14, { color: C.ink2 })}>Make 2 variants with Mei and Kwame, everything else kept, or edit a copy. Both confirm the cost again before anything renders.</span>
                <span style={row(8, { alignItems: 'center', paddingTop: 4 })}>
                  <Quiet>Set up variants · 30*</Quiet>
                  <Quiet>Edit a copy · re-render 15*</Quiet>
                </span>
                <span style={t(12, { color: C.ink2 })}>Edit a copy opens Review with every step filled. This version stays in Projects.</span>
              </div>
            </div>
            <div data-pin={5} style={{ ...col(8), padding: '12px 20px', borderTop: `1px solid ${C.line}` }}>
              <span style={t(12, { fontWeight: 600, color: C.ink2 })}>
                Rendered in about <Ph>2 min</Ph>
              </span>
              <span style={row(16)}>{['Voice', 'Lip-sync', 'Scenes', 'Final'].map(stage)}</span>
            </div>
          </Stack>
          <span style={{ flex: 1 }} />
          <span style={t(12, { color: C.ink2 })}>* Placeholder until the PM confirms pricing, charging (q5) and render time. {SAMPLE_NOTE.slice(2)}</span>
        </>
      }
      stage={
        <>
          <StageTop title="Your video" note="Final render · 12 s" right={<span style={t(12, { color: C.onStage2 })}>Also saved in Projects</span>} />
          <div style={row(32, { flex: 1, alignItems: 'center', minHeight: 0 })}>
            <Frame shot="emma" warm w={FRAME_W} caption={HOOK} tag="Final" full />
            <Storyboard pin={6} warm items={beats({ hook: 'emma', benefit: 'sample' })} active={1} header={<SbHead title="Scenes" note="select one to jump there" />} />
          </div>
          <OutputStrip format="Rendered" cost="Charged" bal="105" len="12 s" lenLabel="Length" />
        </>
      }
    />
  );
}

/* ---------- 7 · Narrow width: four phones ---------- */

const PH_W = 300;
const PH_H = 640;

function Phone({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div style={col(8, { alignItems: 'center', width: PH_W, flexShrink: 0 })}>
      <div style={{ ...col(0), width: PH_W, height: PH_H, borderRadius: 28, border: `1px solid ${C.line2}`, background: C.paper, overflow: 'hidden' }}>{children}</div>
      <span style={t(12, { color: C.ink2, textAlign: 'center' })}>{label}</span>
    </div>
  );
}

function PhoneTop({ step, pin }: { step: string; pin?: number }) {
  return (
    <div style={{ ...row(8, { alignItems: 'center' }), padding: '14px 16px 10px', borderBottom: `1px solid ${C.line}` }}>
      <span data-pin={pin} style={{ ...row(2, { alignItems: 'center' }), ...t(12, { fontWeight: 600, ...num, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: C.line2 }) }}>
        <ChevronLeft size={14} />
        {step}
      </span>
      <span style={{ flex: 1 }} />
      <span style={t(14, { fontWeight: 600 })}>Untitled video</span>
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

function Sticky({ children }: { children: ReactNode }) {
  return <div style={{ ...col(8), padding: 12, borderTop: `1px solid ${C.line}`, background: C.paper }}>{children}</div>;
}

function MobileScreen() {
  const mini = (b: BeatTile, on?: boolean, warm?: boolean) => (
    <span key={b.n} style={{ ...row(8, { alignItems: 'center' }), padding: 4, borderRadius: 8, border: `1px solid ${on ? C.onStage : C.stageLine}` }}>
      <MiniThumb shot={b.shot} w={22} warm={warm} building={b.building} dimmed={b.dimmed} />
      <span style={col(0, { minWidth: 0 })}>
        <span style={t(12, { fontWeight: 600, color: b.shot === 'slot' ? C.onStage2 : C.onStage, ...ell })}>
          {b.n} · {b.label}
        </span>
        {b.note && <span style={t(12, { color: C.onStage2, ...ell })}>{b.note}</span>}
      </span>
    </span>
  );
  const sumRows = (
    <div style={col(0)}>
      {[
        ['Script', '3 lines · about 12 s'],
        ['Tone', 'Luxury Cinematic'],
        ['Presenter', 'Emma · English (UK)'],
        ['Format', '9:16 vertical'],
      ].map(([k, v]) => (
        <span key={k} style={{ ...row(8, { alignItems: 'baseline' }), padding: '8px 0', borderBottom: `1px solid ${C.line}` }}>
          <span style={t(14, { fontWeight: 600, width: 76, flexShrink: 0 })}>{k}</span>
          <span style={t(14, { color: C.ink2, flex: 1, ...ell })}>{v}</span>
          <TextLink>Edit</TextLink>
        </span>
      ))}
    </div>
  );
  const costRow = (
    <span style={row(8, { alignItems: 'baseline' })}>
      <span style={t(12, { color: C.ink2, flex: 1 })}>Cost · balance after</span>
      <span style={t(14, num)}>
        <Ph>15</Ph> · <Ph>120</Ph> → <Ph>105</Ph>
      </span>
    </span>
  );
  return (
    <div style={{ ...col(16), width: W, height: H, background: C.bone, padding: '24px 16px', overflow: 'hidden', fontFamily: TEXT }}>
      <div style={row(16, { alignItems: 'baseline', paddingLeft: 8 })}>
        <span style={d(32)}>On a phone: stage peek, open step, sticky primary</span>
        <span style={t(14, { color: C.ink2 })}>Finished steps sit behind “‹ Step n of 5”.</span>
      </div>
      <div style={row(16, { justifyContent: 'center' })}>
        {/* 1 · Script */}
        <Phone label="Script: Undo names the rewrite; the peek drops its caption">
          <PhoneTop step="Step 2 of 5" pin={2} />
          <Peek pin={1}>
            <MiniThumb shot="product" w={96} />
            <div style={col(6, { flex: 1, minWidth: 0 })}>{beats({ hook: 'product', benefit: 'slot' }).map((b) => mini({ ...b, note: undefined }, b.n === 1))}</div>
          </Peek>
          <div style={{ ...col(12), flex: 1, padding: 14, overflow: 'hidden' }}>
            <span style={d(24)}>What they’ll say</span>
            <div style={{ ...col(4), padding: 10, borderRadius: 8, background: C.bone, ...focusRing }}>
              <span style={row(8, { alignItems: 'center' })}>
                <span style={t(12, { fontWeight: 600, color: C.ink2 })}>1 · Hook</span>
                <span style={{ flex: 1 }} />
                <span style={{ ...row(2, { alignItems: 'center' }), ...t(12, { color: C.ink2, ...num }) }}>
                  <ChevronLeft size={12} />2 of 2
                  <ChevronRight size={12} color={C.line2} />
                </span>
              </span>
              <span style={t(16)}>{HOOK}</span>
              <span style={row(6, { paddingTop: 4, flexWrap: 'wrap', alignItems: 'center' })}>
                <Quiet small>Shorter</Quiet>
                <Quiet small>More casual</Quiet>
                <Quiet small>Rewrite</Quiet>
                <TextLink small icon={<Undo2 size={12} />}>
                  Undo rewrite
                </TextLink>
              </span>
            </div>
            <div style={{ ...col(4), padding: '0 10px' }}>
              <span style={t(12, { fontWeight: 600, color: C.ink2 })}>2 · Benefit · Needs your words</span>
              <span style={{ padding: '6px 10px', borderRadius: 8, border: `1.5px dashed ${C.line2}`, ...t(14, { color: C.ink2 }) }}>{SLOT}</span>
            </div>
          </div>
          <Sticky>
            <span style={{ display: 'flex' }}>
              <Primary wide icon={<ArrowRight size={16} />}>
                Continue to tone
              </Primary>
            </span>
            <span style={t(12, { color: C.ink2 })}>1 line still needs your words, you can finish it later</span>
          </Sticky>
        </Phone>

        {/* 2 · Review, building */}
        <Phone label="Review: Generate waits for the free draft">
          <PhoneTop step="Step 5 of 5" />
          <Peek pin={3}>
            <div style={col(8, { flex: 1, minWidth: 0 })}>
              <span style={row(8, { alignItems: 'baseline' })}>
                <span style={t(14, { fontWeight: 600, color: C.onStage })}>Building draft</span>
                <span style={t(12, { color: C.onStage2, ...num })}>scene 2 of 3 · free</span>
              </span>
              <div style={row(8)}>
                <MiniThumb shot="emma" w={56} warm cap="Glass skin" />
                <MiniThumb shot="texture" w={56} building />
                <span style={{ width: 56, height: 100, borderRadius: 8, border: `1px solid ${C.stageLine}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...t(12, { color: C.onStage2 }) }}>3</span>
              </div>
            </div>
          </Peek>
          <div style={{ ...col(12), flex: 1, padding: 14, overflow: 'hidden' }}>
            <span style={d(24)}>Review and generate</span>
            {sumRows}
          </div>
          <Sticky>
            {costRow}
            <span style={{ display: 'flex' }}>
              <Primary pin={4} wide disabled compact>
                Generate · waiting for the draft
              </Primary>
            </span>
            <span style={t(12, { color: C.ink2 })}>Unlocks when the free draft has loaded. *Placeholders (q5).</span>
          </Sticky>
        </Phone>

        {/* 3 · Review, draft failed */}
        <Phone label="Review: the draft failed, and you can still go on">
          <PhoneTop step="Step 5 of 5" />
          <Peek>
            <MiniThumb shot="emma" w={56} warm dimmed />
            <div style={col(4, { flex: 1, minWidth: 0 })}>
              <span style={t(14, { fontWeight: 600, color: C.onStage })}>Preview couldn’t load</span>
              <span style={t(12, { color: C.onStage2 })}>Scene 1 still only. Your script and choices are saved.</span>
              <TextLink dark small icon={<RefreshCw size={12} />}>
                Try again
              </TextLink>
            </div>
          </Peek>
          <div style={{ ...col(12), flex: 1, padding: 14, overflow: 'hidden' }}>
            <span style={d(24)}>Review and generate</span>
            {sumRows}
          </div>
          <Sticky>
            <span data-pin={5} style={{ ...row(8, { alignItems: 'center' }), ...t(14, { fontWeight: 600 }) }}>
              <TriangleAlert size={16} color={C.ink} style={{ flexShrink: 0 }} />
              Draft preview unavailable
            </span>
            {costRow}
            <span style={{ display: 'flex' }}>
              <Primary wide compact>
                Generate without preview · 15*
              </Primary>
            </span>
            <span style={t(12, { color: C.ink2 })}>You’ll see it first when it renders. Still charged only when it finishes.*</span>
          </Sticky>
        </Phone>

        {/* 4 · Review, ready */}
        <Phone label="Review: every line written, draft loaded, Generate ready">
          <PhoneTop step="Step 5 of 5" />
          <Peek>
            <MiniThumb shot="emma" w={56} warm cap="Glass skin" />
            <div style={col(4, { flex: 1, minWidth: 0 })}>
              <span style={t(14, { fontWeight: 600, color: C.onStage })}>Draft ready · free</span>
              <span style={t(12, { color: C.onStage2, ...num })}>0:00 of 0:12 · tap to play</span>
            </div>
            <span style={{ width: 32, height: 32, borderRadius: 16, background: C.scrim, border: `1px solid ${C.stageLine}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Play size={12} color={C.onStage} fill={C.onStage} />
            </span>
          </Peek>
          <div style={{ ...col(10), flex: 1, padding: 14, overflow: 'hidden' }}>
            <span style={d(24)}>Review and generate</span>
            <span style={t(12, { color: C.ink2 })}>What Emma will say</span>
            {[HOOK, null, CTA].map((s, i) => (
              <span key={i} style={row(8, { alignItems: 'baseline' })}>
                <span style={t(12, { color: C.ink2, fontWeight: 600, width: 10, flexShrink: 0 })}>{i + 1}</span>
                {s ? (
                  <span style={t(14)}>{s}</span>
                ) : (
                  <span style={{ ...row(6, { alignItems: 'center', flexWrap: 'wrap' }), ...t(14) }}>
                    {SAMPLE} <SampleTag />
                  </span>
                )}
              </span>
            ))}
          </div>
          <Sticky>
            <span style={row(12)}>
              <Check1 ok>Draft loaded</Check1>
              <Check1 ok>3 of 3 lines</Check1>
            </span>
            {costRow}
            <span style={{ display: 'flex' }}>
              <Primary pin={6} wide>
                Generate · 15 credits*
              </Primary>
            </span>
            <span style={t(12, { color: C.ink2 })}>Charged when the render finishes.* Sample* stands in for your line.</span>
          </Sticky>
        </Phone>
      </div>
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

export const T3_DESIGN_V2: FinalDesign = {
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
      name: 'Script & hook, after a Rewrite (step 2 of 5)',
      short: 'Script',
      C: ScriptScreen,
      before: Before,
      changes: {
        added: [
          'v2: Undo now names what it reverses (“Undo rewrite”) and sits with this line’s versions (‹ 2 of 2 ›) as one history; it appears only after an action.',
          'v2: “Redraft AI lines”, with “Your written lines stay.” under it.',
          'v2: under Continue, “1 line still needs your words, you can finish it later”.',
          'v2: each scene tile has its own shot (bottle, empty slot, end card) and its real caption, not a grey bar.',
          'A script step before any visual choice: three lines (hook, benefit, call to action), each editable in place.',
          'A benefit slot the AI leaves empty (“Needs your words”), because a photo can’t tell it what the product does.',
        ],
        changed: [
          'v2: the “Step 2 of 5” eyebrow is gone on desktop. The ticks and the circled number are the only progress cues.',
          'v2: the product is no longer blown up 3× on the stage. It stands small on a drawn tabletop, at about 1.8× its 57 px source.',
          'The preview became the stage: a dark full-height panel taking 800 of 1280 px, instead of “Preview will appear here”.',
          'The step cards became one container: done, open and next told apart by a marker and by height, not fills.',
          'Blue everywhere became Bone and Espresso, with Burnt Orange only on the one primary.',
        ],
        kept: ['Done steps fold to one line with Edit; the product row still shows what the AI read.', 'One filled action at the end of the open step.', '“Hear the script · neutral voice, not your presenter”.'],
      },
      pins: [
        { n: 1, tech: 'scale-contrast', what: 'The dark stage runs the full height and takes 800 of 1280 px; the steps get a 480 px column.', why: 'Agreed condition 1 (b1’s proportions). Both reviewers confirmed it is met; unchanged in v2.', against: 'A narrow column makes long steps. Done steps fold to one line and only one step is open, so the column fits 800 px here. A short laptop may still need to scroll.' },
        { n: 2, tech: 'similarity', what: 'Three scene tiles, each with its own shot: 1 the bottle on the tabletop, 2 an empty dashed slot, 3 an end card with the product and a “Shop now” pill. Each carries its real caption at thumbnail size.', why: 'Answers rv1-arthur-3: the tiles were one repeated product shot with a grey bar, so they read as a wireframe. Different framings show what each line becomes. Still credited to the Google Vids storyboard ref (condition 2), 3 tiles.', against: 'At 72 px the caption is clipped to a few words. The full line sits beside the thumbnail, so the caption is only a cue.' },
        { n: 3, tech: 'instant-feedback', what: 'On the focused hook: “Undo rewrite” next to ‹ 2 of 2 ›, its versions. Version 1 was the AI’s first draft; the rewrite made version 2.', why: 'Answers rv1-elena-2 and rv1-arthur-4: Undo names the action it reverses and is absent on a line nobody changed (see line 3). Undo and the arrows are one history. Answers rv1-arthur-5: “Draft 1 of 3” implied three AI alternatives; v2 counts only versions the user made, so there is no invented figure left to asterisk.', against: 'Two controls for one history can still read as two. The arrows only step through what Undo would step through, and they sit side by side.' },
        { n: 4, tech: 'empty-guidance', what: 'The benefit line is a dashed slot, “Your key benefit, in your words · Needs your words”, with “We only read the photo, so we won’t guess claims.”', why: 'Kept: both reviewers listed it under what works. Inventing a benefit would be a product claim. v2 follows it through: Review now refuses to Generate while it is empty (screen 4).', against: 'A blank slot slows down people who want a one-click ad. They can continue now and finish it later, but not pay for it empty.' },
        { n: 5, tech: 'step-indicator', what: 'The 5-part tick line and the circled step number. The “Step 2 of 5” eyebrow is removed on desktop.', why: 'Answers rv1-elena-9 and rv1-arthur-2: three progress cues in 120 px became two. Elena asked to drop the eyebrow; Arthur accepted that as his alternative (“keep the bar and delete the eyebrow, but pick one”). The marker stays because it is the agreed “state through marker and height” (condition 8). The phone keeps “‹ Step 2 of 5”, since it has no ticks.', against: 'Ticks and markers still repeat each other slightly. The ticks give the count, the marker the state; neither has words saying the same thing twice.' },
        { n: 6, tech: 'one-primary', what: '“Continue to tone” stays enabled, the only Burnt Orange. Under it: “1 line still needs your words, you can finish it later”.', why: 'Answers the S1 part of rv1-elena-1: Continue no longer moves on silently past an empty line. It doesn’t block (the benefit is often written last); Review does block (screen 4).', against: 'People may ignore a quiet note. That is acceptable here because the paid step will stop them.' },
        { n: 7, tech: 'signifier', what: '“Redraft AI lines”, outlined, with “Your written lines stay.” under it.', why: 'Answers rv1-elena-3: the name says what it touches and the note says what it doesn’t. What happens after it runs, with “Undo redraft”, is drawn on screen 2 (rv1-arthur-4).', against: 'Some users will want to redraft everything, their line included. They can clear their line first.' },
        { n: 8, tech: 'common-region', what: 'Format, length, cost and balance in one strip under the stage. Format reads “9:16 vertical · Change”.', why: 'Unchanged; condition 6 (q3 open) and condition 9 (placeholders) were met in round 1.', against: 'Footnotes add noise. There is one, and it goes once the PM confirms the numbers.' },
        { n: 9, tech: 'aesthetic-trust', what: 'The draft frame: the bottle stands small on a drawn tabletop, its grey photo backdrop multiplied into the wall.', why: 'Answers rv1-arthur-6 for the product: the only source is a 57 px crop, so v1’s 168 px hero was a 3× upscale. v2 shows it at about 100 px and lets the set fill the frame. No sharper source exists, so this doesn’t pretend one does.', against: 'A small product in a big frame can look empty. The caption and the tabletop take the lower half, as in a real product shot.' },
      ],
    },
    {
      id: 'redraft',
      name: 'Script after “Redraft AI lines”, with the Undo bar',
      short: 'Redraft',
      C: RedraftScreen,
      changes: {
        added: [
          'New screen in v2: the state after Redraft AI lines. An inline bar above the lines, “Redrafted 2 lines · Hook and call to action. Your line was kept.”, with “Undo redraft”.',
          'The benefit line filled with a sample (“Hydrates for 24 hours.” tagged Sample*), labelled “Your line · kept”; the two AI lines tagged “Redrafted”.',
          'Scene 2 now shows a close-up of the texture, captioned with the line.',
        ],
        changed: ['The line actions are hidden because no line is focused; they come back when you click into a line.'],
        kept: ['The same container, stage, storyboard and strip as screen 1.'],
      },
      pins: [
        { n: 1, tech: 'instant-feedback', what: 'A bordered bar above the lines: “Redrafted 2 lines”, which lines, “Your line was kept”, and “Undo redraft” on the right.', why: 'Answers rv1-elena-3 and rv1-arthur-4: the most destructive AI action now lands with a named Undo, as agreed condition 3 requires. It stays until the next edit, as Elena proposed. It’s outlined, not tinted, so it doesn’t look like a step container (condition 8).', against: 'A bar that stays can be ignored. It stays only until the next edit, after which each line has its own Undo.' },
        { n: 2, tech: 'visual-association', what: '“Your line · kept” on the benefit, “Redrafted” on the hook and the call to action.', why: 'Answers rv1-elena-3 (say whether typed lines are kept): it is shown line by line, not just promised.', against: 'Three small tags add text. They go away when the bar does.' },
        { n: 3, tech: 'empty-guidance', what: 'The benefit as the user typed it, “Hydrates for 24 hours.”, in plain ink, with a small Sample* tag and a footnote.', why: 'Answers rv1-elena-1 and rv1-arthur-1: v1 used the empty-slot style for a filled line, so it read as missing. A filled line now looks filled. It is marked as a sample because it isn’t a real claim: the user writes it.', against: 'A sample line can be mistaken for an AI suggestion. The tag and the footnote say it stands in for the user’s words.' },
        { n: 4, tech: 'similarity', what: 'Scene 1 the bottle, scene 2 a close-up of the cream texture with “Hydrates for 24 hours.”, scene 3 the end card with “Shop now”.', why: 'Answers rv1-arthur-3: three framings, one per beat (Arthur’s own list: product, macro, end card), so the storyboard reads as three scenes.', against: 'The macro is a crop of the same 57 px photo and is soft. At 72 px it reads as texture, which is what a macro is; it would not hold at stage size.' },
        { n: 5, tech: 'one-primary', what: '“Continue to tone”, the only Burnt Orange, with no warning under it now that every line has words.', why: 'Shows the other side of rv1-elena-1: the note on screen 1 is there because a line is empty. When nothing is missing, there’s nothing to say.', against: 'None.' },
      ],
    },
    {
      id: 'presenter',
      name: 'Presenter & voice, previewing Mei (step 4 of 5)',
      short: 'Presenter',
      C: PresenterScreen,
      before: Before,
      changes: {
        added: [
          'v2: playing a presenter previews them without selecting them. The stage reads “Previewing Mei · Emma is selected”, with “Use Mei” on the stage.',
          'v2: the top voice button follows the previewed presenter (“Hear the hook in Mei’s voice”).',
          'v2: Mei’s row shows a filled pause button and “Previewing · not selected”.',
          'A name, voice and language on every presenter, plus the reason for that presenter, on its own row.',
        ],
        changed: [
          'v2: the stage still is graded warm, the Luxury Cinematic look picked in step 3, and feathered into a lit set at about 1.5× its source instead of a 1.9× crop filling the frame.',
          'v2: the product inset sits bottom-left, above the caption.',
          'v2: the primary reads “Continue with Emma”, so it’s clear who goes forward.',
          'The separate AI Insight panel and its 40% claim are gone; each reason sits on its own presenter row.',
        ],
        kept: ['A shortlist of four, with one suggested.', 'The real presenter photos, cropped from today’s screen.', '“Voice sample, not lip-synced”.'],
      },
      pins: [
        { n: 1, tech: 'proximity', what: 'Each presenter’s reason sits on the presenter’s own row: Kwame, “Warmer, if you want it less formal.”', why: 'Kept from v1 (both reviewers praised the one-line reasons). PAIR: a specific reason at the moment of choice.', against: 'Reasons get generic fast. Each one has to name something you can check.' },
        { n: 2, tech: 'signifier', what: 'Mei’s play button is filled and shows pause; her row says “Previewing · not selected”. Her radio stays empty.', why: 'Answers rv1-elena-10: play is preview-only. Playing and choosing are separate controls with separate states.', against: 'Two states on one row (previewing, not selected) is more to read. It’s one short line, shown only while playing.' },
        { n: 3, tech: 'progressive-disclosure', what: '“Browse all” beside the primary opens every presenter in a drawer. The count is a placeholder: 4 of 240*.', why: 'Kept from v1.', against: 'Big libraries cause choice overload. The drawer opens with the tone filter set.' },
        { n: 4, tech: 'smart-default', what: 'Emma stays selected (radio, ring, “Suggested:”) while Mei plays. The primary reads “Continue with Emma”.', why: 'Answers rv1-elena-10: previewing someone else doesn’t move the selection. The a2 rule is unchanged: the suggestion is pre-selected, named and given a reason.', against: 'Someone may play Mei, like her and press Continue expecting Mei. The button names Emma, so that mistake shows before it happens.' },
        { n: 5, tech: 'instant-feedback', what: 'Top of the stage: “Previewing Mei · Emma is selected”, “Hear the hook in Mei’s voice” (playing), and “Use Mei”.', why: 'Answers rv1-elena-10: the stage shows who is being heard, who is chosen, and one way to switch. The top button follows the preview, as Elena asked. “Use Mei” is outlined so the orange stays on the one primary.', against: 'Two ways to select Mei (the radio, Use Mei). Both do the same thing; Use Mei is just where your eyes are while you listen.' },
        { n: 6, tech: 'aesthetic-trust', what: 'The stage still: Mei graded warm, feathered into a lit Espresso set, at about 1.5× her source, with the product inset bottom-left above the caption.', why: 'Answers rv1-arthur-6 in part. Declined: “a sharp source at 640×1140”. The only photos are crops of the 1892 × 1228 screenshot (Mei is 176 px wide), so a sharper source doesn’t exist. Instead the frame doesn’t pretend: she is smaller in it, warm-graded so the softness reads as the Luxury Cinematic look (which also makes the chosen tone visible, as Arthur asked), and her edges dissolve into the set rather than ending at a crop line. The inset moved bottom-left, as asked.', against: 'It is still a soft photo. Real poster frames from the presenter library will replace it (open in the handover).' },
        { n: 7, tech: 'chunking', what: 'Steps 1–3 fold to one line each, Product, Script and Tone, each with Edit.', why: 'Kept from v1.', against: 'A fold can hide the knock-on effect of an edit. Changing tone shows an inline note that suggestions will refresh.' },
      ],
    },
    {
      id: 'review',
      name: 'Review & generate, a line still empty (step 5 of 5)',
      short: 'Review',
      C: ReviewScreen,
      changes: {
        added: [
          'v2: a second gate. Generate checks the script as well as the draft: “Free draft loaded” ✓ and “1 line still empty” ⚠, icon plus words.',
          'v2: line 2 is an inline input (“Benefit line is empty · Type your key benefit here”), so the user can fix it without leaving Review.',
          'v2: Generate is disabled and says why: “Generate · add your benefit line”, in readable ink2 on the disabled fill (4.78:1).',
          'A free draft play-through on the stage before any credits are spent.',
        ],
        changed: ['v2: the stage plays scene 2 as an empty dashed slot labelled “Benefit line is empty”, not as a filled caption; the tile says it is silent in the draft.', 'The cost sits beside the Generate button, with the balance worked out (placeholders).'],
        kept: ['The cost block: “Generating costs 15*”, “Your balance 120* → 105*”, “Charged when the render finishes. Cancel free until then.”, directly above the button.', '“Check what Emma will say. Each Edit returns here.”'],
      },
      pins: [
        { n: 1, tech: 'status-colour', what: 'Two checks above the button: a filled check “Free draft loaded” and an alert icon “1 line still empty”.', why: 'Answers rv1-arthur-1 (the status row lists both checks, icon plus words) and rv1-elena-1. v1 said “Generate is ready” while a line was missing.', against: 'Two checks are more to read than one line. They only show while something is missing; when both pass they read “Draft loaded · 3 of 3 lines” (phone 4).' },
        { n: 2, tech: 'one-primary', what: 'Disabled “Generate · add your benefit line”. Label in ink2 #6b5d53 on #e6dfd2.', why: 'Answers the shared blocker, rv1-elena-1 and rv1-arthur-1: Generate cannot be ready while a script line is empty. Arthur’s label was used. Contrast is fixed as rv1-elena-5 and rv1-arthur-9 asked: 4.78:1 (was 3.82:1). Declined: Elena’s alternative “Generate without it · 2 scenes”. It would charge for a 2-scene ad the user never reviewed in that form, and add a second paid path to the one decision this step exists for; the user can delete the line in Script if they really want 2 scenes.', against: 'A disabled button blocks people who meant to leave the line out. Deleting the line in Script removes the scene, and the gate opens.' },
        { n: 3, tech: 'proximity', what: 'Generating costs 15 credits*; Your balance 120* → 105*; “Charged when the render finishes. Cancel free until then.” Directly above the button.', why: 'Kept: both reviewers listed it under what works. The cost now sits above a disabled button too, so the price is known before the line is written.', against: 'Every number is a placeholder until q5.' },
        { n: 4, tech: 'empty-guidance', what: 'Line 2: “Benefit line is empty”, a focused dashed input “Type your key benefit here”, and “Or write it in the Script step. We won’t guess claims for you.”', why: 'Answers rv1-arthur-1 (line 2 becomes an inline input in the screen-1 dashed style) and rv1-elena-1 (a way back to Script). Fixing it here is one step; going back is the alternative.', against: 'Editing in two places can make them disagree. It’s the same line: typing here updates Script and the stage.' },
        { n: 5, tech: 'peak-end', what: 'The draft plays scene 2 as an empty dashed slot “Benefit line is empty”; tile 2 says “Silent in the draft until you write it”.', why: 'Answers rv1-elena-1 and rv1-arthur-1 on the stage: v1’s caption showed a placeholder as if it would render. Now the gap is visible as a gap. The stage still is the treated, warm-graded Emma (rv1-arthur-6).', against: 'A gap in the preview looks broken. The label says what it is and the fix is beside it.' },
        { n: 6, tech: 'reading-path', what: 'The four folded rows above read as the review list; Script now reads “2 of 3 lines written”.', why: 'One container, as agreed (condition 8). The fold itself now tells you what’s missing.', against: 'Edit jumps away from Review. Each Edit returns here, and the copy says so.' },
      ],
    },
    {
      id: 'rendering',
      name: 'Rendering, after Generate',
      short: 'Rendering',
      C: RenderingScreen,
      changes: {
        added: [
          'New screen in v2: the render in progress. A four-segment log (Voice ✓, Lip-sync ✓, Scenes in progress, Final waiting), “Scenes · rendering scene 2 of 3”.',
          '“Cancel · no charge” as a text link, and “You can leave, we’ll save it to Projects.”',
          'The cost restated as “Charged when it finishes 15*” and “Your balance until then 120*”.',
          'The stage dims the draft with “Rendering scene 2 of 3”; tile 1 Rendered, tile 2 Rendering now, tile 3 Waiting.',
          'The script being rendered, with the benefit sample line in plain ink.',
        ],
        changed: ['No filled primary on this screen: there is nothing to decide while it renders.'],
        kept: ['The same stage, frame, storyboard and strip.'],
      },
      pins: [
        { n: 1, tech: 'step-indicator', what: 'The render log fills stage by stage: Voice and Lip-sync done, Scenes half full, Final empty, each with an icon and a word.', why: 'Answers rv1-elena-4: the most anxious moment is drawn, reusing the four-segment log of the result screen as she asked.', against: 'The stages are an engineering guess. If the pipeline has other stages, the labels change; the pattern stays.' },
        { n: 2, tech: 'signifier', what: '“Cancel · no charge” as an underlined text link.', why: 'Answers rv1-elena-4: “Cancel free until then” was promised on Review but never drawn. A text link, so it isn’t loud enough to hit by mistake.', against: 'Cancel late in a render wastes compute. That is a pricing question (q5): the link says no charge because Review promised it.' },
        { n: 3, tech: 'motion-signal', what: 'The frame dims the draft still and shows “Rendering scene 2 of 3” with a bar; the tiles read Rendered, Rendering now (striped) and Waiting.', why: 'Answers rv1-elena-4 (the stage shows the draft dimmed with the scene count). The storyboard repeats it scene by scene.', against: 'Respect reduced motion: the bar steps forward and the stripes don’t move.' },
        { n: 4, tech: 'proximity', what: '“Charged when it finishes 15 credits*” and “Your balance until then 120*”.', why: 'Keeps the honesty of the Review cost block that both reviewers praised: nothing is charged yet, and the screen says so where the money is shown.', against: 'Placeholders until q5.' },
        { n: 5, tech: 'size-hierarchy', what: '“What Emma is saying”: the three lines, with “Hydrates for 24 hours.” in plain ink and its Sample* tag.', why: 'Answers rv1-elena-1: a real sample line in plain ink where v1 had a placeholder, so the paid render is visibly of a finished script.', against: 'It repeats the review list. It is small (14 px) and it’s what people check if they wonder what they paid for.' },
        { n: 6, tech: 'one-primary', what: 'No orange on this screen. The actions are “Cancel · no charge” (text) and “Go to Projects” (outlined).', why: 'Condition 8: the accent marks the single next action, and while rendering there isn’t one. Leaving is fine (rv1-elena-4, “You can leave”).', against: 'A screen with no primary can feel stuck. The log moves, and the copy says you can leave.' },
      ],
    },
    {
      id: 'result',
      name: 'Result',
      short: 'Result',
      C: ResultScreen,
      changes: {
        added: [
          'v2: “Back to edit” in place of the step ticks; the save line reads “Rendered · in Projects”.',
          'v2: “Edit a copy · re-render 15*” with “This version stays in Projects.”, in the same outlined style as “Set up variants · 30*”.',
          'A result state: the rendered video on the stage, Export MP4 as the one primary, share link and captions as secondaries.',
        ],
        changed: [
          'v2: 48 px of air above “Ready to export”; the render receipt (Rendered in about 2 min*, four stages) moved to the bottom of the card; the footnote is anchored to the bottom of the column.',
          'v2: the scene tiles show the sample benefit line and three different shots.',
          'Export appears for the first time, here, on the result.',
        ],
        kept: ['The same stage, frame and strip, so the made video sits exactly where the draft did.', '“Scenes · select one to jump there”.'],
      },
      pins: [
        { n: 1, tech: 'peak-end', what: '“Ready to export” in the 48 px display face, 48 px below the card edge, over the receipt line.', why: 'Answers rv1-arthur-7: the result needed air to feel like an arrival.', against: 'A big headline can turn into a slogan. This one only states what happened.' },
        { n: 2, tech: 'one-primary', what: '“Export MP4”, full column width, the only Burnt Orange.', why: 'Unchanged; condition 5 (Export only on the result) was met in round 1.', against: 'Some people want to share first. Share is one click away, outlined.' },
        { n: 3, tech: 'familiar-convention', what: 'No step ticks. “‹ Back to edit” under the breadcrumb, and “Rendered · in Projects” in the save slot.', why: 'Answers rv1-elena-9 (replace the ticks with Back to edit) and rv1-arthur-7 (“Projects / Untitled video · Rendered”): the user is out of the wizard.', against: 'Back to edit could suggest editing this render in place. It opens a copy, like “Edit a copy”.' },
        { n: 4, tech: 'progressive-disclosure', what: 'Two outlined buttons of equal weight, “Set up variants · 30*” and “Edit a copy · re-render 15*”, then “Edit a copy opens Review with every step filled. This version stays in Projects.”', why: 'Answers rv1-elena-8: the label says it is a copy, the sub-line says where you land and that the paid export is safe, and both paid follow-ups share one style.', against: 'Two paid buttons right under Export could read as upsell. They are outlined, below a divider, and each shows its price.' },
        { n: 5, tech: 'first-last', what: 'The render receipt, “Rendered in about 2 min*” with Voice, Lip-sync, Scenes, Final checked, at the bottom of the card; the footnote at the bottom of the column.', why: 'Answers rv1-arthur-7: the receipt is a footnote to the result, not its header, and the empty column space now sits between card and footnote rather than around a floating line.', against: 'Some space below the card remains. It is deliberate: the card is short because the job is done.' },
        { n: 6, tech: 'similarity', what: 'The scene tiles: Emma, the texture close-up with “Hydrates for 24 hours.” (Sample*), the end card.', why: 'Answers rv1-elena-1 (the result no longer shows “‹your benefit line›”) and rv1-arthur-3 (three distinct shots).', against: 'The sample stands in for user copy; real renders show what the user wrote.' },
      ],
    },
    {
      id: 'narrow',
      name: 'Narrow width: script, draft building, draft failed, ready',
      short: 'Mobile',
      C: MobileScreen,
      changes: {
        added: [
          'v2: four phones instead of two. New: the draft-failed state (“Preview couldn’t load · Try again”, “Draft preview unavailable”, “Generate without preview · 15*”) and the ready state with the sample line and “Generate · 15 credits*”.',
          'v2: “Undo rewrite” and ‹ 2 of 2 › on the phone’s focused hook; “‹ Step 2 of 5” is a tappable back.',
          'v2: the building peek is a 3-tile mini storyboard: scene 1 built, scene 2 striped while it builds, scene 3 waiting.',
        ],
        changed: ['v2: the script peek thumbnail is 96 px with no caption; the scene list beside it carries the words.', 'v2: the disabled Generate label is ink2, 4.78:1 on the disabled fill.', 'The explainer column became one line above the phones, to make room.'],
        kept: ['The same tokens, beats, line actions and placeholders as desktop.', 'Peek, open step, sticky primary, in that order (condition 1).'],
      },
      pins: [
        { n: 1, tech: 'peek', what: 'The script peek: a 96 px 9:16 thumbnail with no caption, beside the three scenes.', why: 'Answers rv1-arthur-10: the caption wrapped to four lines in the 80 px tile. It is dropped, as Arthur suggested, because the scene list next to it already names each line.', against: 'Without a caption the thumbnail says less. Tapping it opens the stage full screen with captions.' },
        { n: 2, tech: 'instant-feedback', what: '“‹ Step 2 of 5” top left, tappable; on the focused hook, ‹ 2 of 2 › and “Undo rewrite” at the end of the chip row (it wraps at this width).', why: 'Answers rv1-elena-7: on a phone an AI rewrite can be undone, named the same as desktop, and the step label is a back affordance that opens the finished steps.', against: 'The chip row wraps to two lines on a 292 px phone. Undo lands at the start of the second line, still next to the actions.' },
        { n: 3, tech: 'motion-signal', what: '“Building draft · scene 2 of 3 · free”, with a mini storyboard: scene 1 is Emma’s still, scene 2 is striped with a spinner, scene 3 is an outline.', why: 'Answers rv1-arthur-8: v1’s blank brown rectangle read as a broken image. The tiles fill in as scenes build, matching the text.', against: 'Respect reduced motion: stripes and spinner are still; tiles swap when ready.' },
        { n: 4, tech: 'signifier', what: 'Disabled “Generate · waiting for the draft”, with “Unlocks when the free draft has loaded.” under it.', why: 'Answers rv1-elena-5 and rv1-arthur-9: the label is ink2 #6b5d53 on #e6dfd2, 4.78:1 (was 3.82:1). Condition 4, closed state.', against: 'Disabled buttons are often skipped by screen readers. The reason is real text, linked to the button.' },
        { n: 5, tech: 'status-colour', what: 'Phone 3: the peek shows scene 1’s still, dimmed, “Preview couldn’t load · Try again”; the sticky bar shows a warning icon and “Draft preview unavailable”, and the primary is re-enabled as “Generate without preview · 15*”.', why: 'Answers rv1-elena-6 and rv1-arthur-9: condition 4’s fallback is drawn, not just described. Their wording was used. The warning is an icon plus words, not orange.', against: 'Some will pay without ever seeing a draft. The label on the button says so, and the charge still waits for the finished render.' },
        { n: 6, tech: 'one-primary', what: 'Phone 4: “Draft loaded ✓ · 3 of 3 lines ✓”, the cost line, and “Generate · 15 credits*”, with the sample line in the script above.', why: 'The ready state for rv1-elena-1 and rv1-arthur-1: Generate is ready only when both checks pass. The price stays on the button, as both reviewers asked to keep.', against: 'Drawn only on the phone in v2; the desktop ready state is the same layout as screen 4 with both checks passing.' },
      ],
    },
  ],
  handover: {
    served: [
      'Round 1 review, all 20 comments: the shared blocker is fixed. Generate needs both the free draft and a complete script; the empty case (screen 4) and the ready case (phone 4) are drawn, and a filled line looks filled (a plain-ink sample, tagged Sample*), so no screen shows a placeholder being paid for.',
      'New states drawn: post-Redraft with “Undo redraft” (screen 2), the render in progress with “Cancel · no charge” (screen 5), “Draft preview unavailable” with “Generate without preview” (phone 3), and a named “Undo rewrite” (screen 1 and phone 1).',
      'Sequence: Product → Script → Tone → Presenter → Review in one container. One open step, one filled action per screen (Continue, then Generate, then Export; none while rendering), and Export only on the result.',
      'Infer: every AI suggestion carries its reason where it’s made. AI edits land with an Undo that names the edit. Redraft says it keeps the user’s lines and shows that it did. Preview and selection of presenters are separate.',
      'Differentiate: the user’s video is the biggest thing on every screen, on a full-height Espresso stage. From step 3 on, the stills take the warm Luxury Cinematic grade, so the chosen tone shows.',
      'Group: format (with Change), length, cost and balance in one strip under the stage; on Review and Rendering the cost is repeated beside the action.',
      'Kept from the reviewers’ “works”: the cost block above a priced Generate, the benefit slot that won’t invent claims, “Each Edit returns here” and “select one to jump there”, the honest preview labels, one Burnt Orange primary, the bone / espresso split with Instrument Serif titles.',
      'Visual system unchanged: PREMIUM Bone · Espresso · Burnt Orange; Instrument Serif 24 (phone) / 32 / 48; Instrument Sans 12 / 14 / 16; tabular numbers; flex and gap only. The disabled label is now ink2 (4.78:1).',
    ],
    open: [
      'Declined in part, rv1-arthur-6: a sharp 640×1140 presenter source isn’t available. The only photos are crops of the 1892 × 1228 screenshot (Emma 178 px, Mei 176 px, the product 57 px). v2 shows them at about 1.5× at most, warm-graded and feathered into a drawn set, and keeps scene thumbnails downscaled (sharp). Real poster frames from the presenter library are still needed before this ships.',
      'Declined, rv1-elena-1’s alternative: “Generate without it · 2 scenes”. It would add a second paid path and charge for an ad structure the user never reviewed. Deleting the line in Script does the same thing on purpose.',
      'The desktop ready state of Review isn’t drawn as its own screen (7-screen limit); it is screen 4 with both checks passing and “Generate · 15 credits*” enabled, as on phone 4.',
      'Not drawn still: the Tone step open (condition a2, both reviewers marked it “partly”). Its rule is unchanged: a locked tone is never suggested; the suggestion is pre-selected with its reason. Also not drawn: the Browse-all drawer, low balance, Pro presenter, render failed.',
      'Arthur’s condition note: the 0:12 / 0–5 s timings come from the script’s word count (about 2.5 words a second) and are not marked; 20 MB and 30 s from condition 9 don’t appear on these screens.',
      'Kai’s point: the tiles mirror the script and aren’t directly editable. Text-as-timeline editing should be tested first.',
      'q1 assumed (AI drafts hook and CTA, the user writes the benefit). q3 open (“Change”, or “Fixed”). q5 open: every credit figure, the balance, “charged when it finishes” and “Cancel · no charge” are placeholders. Names and voices for Mei, Kwame and Ada are placeholders.',
      'The template rule is only partly met: the app’s sidebar and identity were omitted, not redesigned.',
    ],
  },
  components: [
    { component: 'stepper', verdict: 'adapt', reason: 'Five labelled segments. Done, current and next told apart by tone and bar height. Hidden on the result, replaced by Back to edit.' },
    { component: 'accordion', verdict: 'adapt', reason: 'The single step container: done rows fold to one line with Edit, one open step, next rows readable. State shows through marker and height, not fills.' },
    { component: 'inline-edit', verdict: 'reuse', reason: 'Each script line edits in place, with a visible focus ring, including the empty line on Review.' },
    { component: 'ai-inline-edit', verdict: 'adapt', reason: 'Line-level Shorter / More casual / Rewrite, shown only on the focused line. Each lands with an Undo that names the action, beside the line’s versions.' },
    { component: 'undo-bar', verdict: 'adapt', reason: 'Inline “Undo rewrite” on the line it changed; an outlined bar “Redrafted 2 lines · Undo redraft” above the lines after a Redraft.' },
    { component: 'radio', verdict: 'adapt', reason: 'Presenter rows as a radio group, with play as a separate preview control that never selects.' },
    { component: 'video-player', verdict: 'adapt', reason: 'The 9:16 stage frame with draft, preview, playing, rendering (dimmed) and final states.' },
    { component: 'drawer', verdict: 'reuse', reason: '“Browse all presenters” opens the full library with filters (not drawn).' },
    { component: 'filter-bar', verdict: 'reuse', reason: 'Language, voice, age and setting filters inside the drawer.' },
    { component: 'ai-usage', verdict: 'adapt', reason: 'Cost, balance and balance-after beside Generate and during rendering, with placeholder figures and a q5 footnote.' },
    { component: 'progress', verdict: 'reuse', reason: 'The draft-building mini storyboard and the render log by stage.' },
    { component: 'success-state', verdict: 'adapt', reason: 'The result: “Ready to export”, a receipt line, Export MP4, then variants and Edit a copy.' },
    { component: 'button', verdict: 'reuse', reason: 'One filled Burnt Orange primary per screen (none while rendering), outlined secondaries, underlined text links, and a readable disabled state that states its reason.' },
    { component: 'breadcrumbs', verdict: 'reuse', reason: 'GenStudio / Projects / Untitled video, one noun throughout.' },
    { component: 'wizard-footer', verdict: 'adapt', reason: 'On phones, the sticky bottom bar holding the single primary, with the cost line and checks on Review.' },
    { component: 'tile', verdict: 'adapt', reason: 'Scene tile: a 9:16 thumbnail with the beat’s own shot and caption, plus number, label, timing, line and status.' },
    { component: 'badge', verdict: 'adapt', reason: 'Placeholder figure (dashed underline + asterisk) and a Sample* tag for stand-in user copy.' },
  ],
};
