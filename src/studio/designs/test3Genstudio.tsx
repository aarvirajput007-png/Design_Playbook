/**
 * Final design v3 · GenStudio "New video" builder · the premium pass, built by Jules.
 *
 * Why v3: the owner rated v2 10/100 against his references (Banani's B-Roll and AI Creation Wizard,
 * Banani's Guided Creation Flow, and strong marketing sites). v2 was cramped and murky: an espresso stage
 * next to a bone column, mostly 12–14 px text, the serif face used small, process notes (q5, asterisks,
 * "placeholder until the PM confirms") shown to the end user, and photos cropped small. v3 keeps v2's
 * product decisions (product → script → tone → presenter → review, line-level AI rewrite with a named Undo,
 * a free draft before paying, the cost beside Generate, the rendering and result states, the empty-line
 * gate, the failed draft, the phone layout) and rebuilds the surface around them.
 *
 * References and what each gave: Banani B-Roll (icon rail, light config column, tinted preview pane,
 * "I noticed" AI callout, cost under the primary); Banani AI Creation Wizard (28 px heading + 16 px subline,
 * large portrait cards with a ringed selection, AI Insight card and label/value summary beside a 9:16
 * preview); Banani Guided Creation Flow (pill stepper in the top bar, frosted status panel on the preview,
 * goal cards).
 *
 * System (no brand kit, so the screens carry their own tokens and ignore k):
 *   Palette   light and airy, one saturated primary used only for the single primary action,
 *             the current step and selected states.
 *             ink #0E1120 · ink2 #565B6B · ink3 #6E7383 (input placeholders) · line #E7E8EE · line2 #D6D9E1
 *             surface #FFFFFF · canvas #F6F7F9 · pane #F1F1FB (the preview side)
 *             primary Ultramarine #3B36E6 · tint #EFEEFE · tint2 #E1DFFC · primaryInk #2C27B8
 *             success #0F7B53 on #E8F6EF · warning #9A4D00 on #FFF4E5
 *   Type      Inter (loaded by the app, native in Figma), tabular numbers.
 *             32 / 28 page headings (700, -0.02em), 20 pane and section titles (600), 16 body, 14 helpers,
 *             12 only for meta (timings, chips, labels on media).
 *   Spacing   4 / 8 / 12 / 16 / 20 / 24 / 32 / 40. Cards pad 16–24, columns pad 32–40, sections sit 24–32 apart.
 *   Shape     radius 8 (chips) · 10 (buttons, thumbs) · 12–14 (cards) · 18 (the preview frame) · 1 px soft
 *             borders, one soft shadow on the preview frame and on the current stepper pill.
 *   Layout    flex and gap only. Absolute positioning is not used anywhere.
 *   Imagery   Unsplash photos in public/studio/test3 (see CREDITS.md there): four presenters at 800 px,
 *             the product at 1600 × 2400, a hand-and-jar benefit shot. All shown well below source size,
 *             with background-size cover. The draft preview is a still with a caption, never a fake
 *             lip-synced video.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowRight,
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clapperboard,
  Clock,
  Copy,
  Download,
  FolderOpen,
  Images,
  Info,
  LayoutTemplate,
  Link2,
  LoaderCircle,
  Maximize2,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  TriangleAlert,
  Undo2,
  Users,
  Volume2,
} from 'lucide-react';
import type { FinalDesign } from './types';

/* ---------- tokens ---------- */

const W = 1280;
const H = 800;

const C = {
  ink: '#0E1120',
  ink2: '#565B6B',
  ink3: '#6E7383',
  line: '#E7E8EE',
  line2: '#D6D9E1',
  surface: '#FFFFFF',
  canvas: '#F6F7F9',
  pane: '#F1F1FB',
  primary: '#3B36E6',
  tint: '#EFEEFE',
  tint2: '#E1DFFC',
  primaryInk: '#2C27B8',
  success: '#0F7B53',
  successTint: '#E8F6EF',
  warn: '#9A4D00',
  warnTint: '#FFF4E5',
  disabled: '#ECEDF2',
  onDisabled: '#565B6B',
  scrim: 'rgba(14,17,32,0.72)',
};

/** "Luxury Cinematic", the tone picked in step 3, as a swatch */
const TONE_SWATCH = 'radial-gradient(80% 60% at 30% 20%, #F6DDBD 0%, rgba(246,221,189,0) 70%), linear-gradient(170deg, #C9A281 0%, #6E4C3B 55%, #2E201A 100%)';
const SHADOW_FRAME = '0 32px 64px -24px rgba(28,24,90,0.38), 0 0 0 1px rgba(14,17,32,0.04)';
const SHADOW_SOFT = '0 1px 2px rgba(14,17,32,0.06), 0 0 0 1px rgba(14,17,32,0.04)';
const RING = '0 0 0 4px rgba(59,54,230,0.10)';

const FONT = "'Inter', 'Inter Tight', system-ui, sans-serif";

type Size = 12 | 13 | 14 | 15 | 16 | 18 | 20 | 22 | 28 | 32;
const t = (size: Size, x?: CSSProperties): CSSProperties => ({
  fontFamily: FONT,
  fontSize: size,
  lineHeight: size >= 22 ? 1.25 : size >= 18 ? 1.3 : size === 16 ? 1.5 : 1.45,
  fontWeight: 400,
  letterSpacing: size >= 28 ? '-0.02em' : size >= 18 ? '-0.01em' : 0,
  color: C.ink,
  ...x,
});
const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' };
/** balanced wrapping, so a two-line sentence never leaves one word on its last line */
const balance = { textWrap: 'balance' } as CSSProperties;
/** no orphan on the last line, for longer text in narrow cards */
const pretty = { textWrap: 'pretty' } as CSSProperties;
const row = (gap: number, x?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'row', gap, ...x });
const col = (gap: number, x?: CSSProperties): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...x });
const ell: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };
const center: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };

/* ---------- photos (public/studio/test3, Unsplash licence) ---------- */

type Pic = 'emma' | 'mei' | 'kwame' | 'ada' | 'presenter-5' | 'presenter-6' | 'product';
const src = (p: Pic) => `/studio/test3/${p}.jpg`;
/** where each face sits in its photo, for avatar zooms */
const FACE: Record<'emma' | 'mei' | 'kwame' | 'ada' | 'leo' | 'rosa', string> = { leo: '50% 30%', rosa: '48% 30%', emma: '50% 36%', mei: '54% 32%', kwame: '47% 26%', ada: '46% 28%' };
type Who = keyof typeof FACE;
/** the photo file for each presenter */
const PIC: Record<Who, Pic> = { emma: 'emma', mei: 'mei', kwame: 'kwame', ada: 'ada', leo: 'presenter-5', rosa: 'presenter-6' };

/** a photo filling a w × h box (cover), optionally zoomed into a point */
function photo(p: Pic, w: number | string, h: number, o?: { pos?: string; zoom?: number }, x?: CSSProperties): CSSProperties {
  return {
    width: w,
    height: h,
    flexShrink: 0,
    backgroundImage: `url(${src(p)})`,
    backgroundSize: o?.zoom ? `${o.zoom * 100}% auto` : 'cover',
    backgroundPosition: o?.pos ?? 'center',
    backgroundRepeat: 'no-repeat',
    backgroundColor: '#E9E7E4',
    ...x,
  };
}
/** the amber dropper bottle sits at about (50%, 48%) of product.jpg; MACRO is a tight close-up of the same bottle, for the Benefit scene */
const MACRO = { pos: '50% 42%', zoom: 3 };
const PRODUCT_POS = '50% 48%';
const bottle = (s: number, x?: CSSProperties) => photo('product', s, s, { pos: PRODUCT_POS, zoom: 2.4 }, { borderRadius: 8, ...x });
const face = (who: Who, s: number, x?: CSSProperties) => photo(PIC[who], s, s, { pos: FACE[who], zoom: 2.2 }, { borderRadius: s / 2, ...x });

/** the owner's screenshot, for Before */
const SHOT = '/studio/test3-genstudio.png';

/* ---------- copy ---------- */

const HOOK = 'Glass skin in 15 seconds? Here’s the one step I don’t skip.';
/** the same lines as on-video captions, broken by hand into two balanced lines */
const HOOK_CAP = ['Glass skin in 15 seconds?', 'Here’s the one step I don’t skip.'];
const CTA = 'Tap Shop Now to try Luxe Serum.';
const HOOK_R = 'One step to glass skin? This is the one I reach for.';
const HOOK_R_CAP = ['One step to glass skin?', 'This is the one I reach for.'];
const CTA_R = 'Try Luxe Serum today. Tap Shop Now.';
/** stands in for the line the user writes; never an AI claim */
const MINE = 'Hydrates for 24 hours.';
const PROJECT = 'Luxe Serum launch';

/* ---------- buttons and small parts ---------- */

function Primary({ children, icon, lead, disabled, wide, pin, h = 48 }: { children: ReactNode; icon?: ReactNode; lead?: ReactNode; disabled?: boolean; wide?: boolean; pin?: number; h?: number }) {
  return (
    <span
      data-pin={pin}
      aria-disabled={disabled || undefined}
      style={{
        ...row(8, { alignItems: 'center', justifyContent: 'center' }),
        height: h,
        padding: '0 20px',
        borderRadius: 10,
        background: disabled ? C.disabled : C.primary,
        boxShadow: disabled ? undefined : '0 1px 2px rgba(59,54,230,0.3), 0 6px 16px -6px rgba(59,54,230,0.55)',
        whiteSpace: 'nowrap',
        flex: wide ? 1 : undefined,
        flexShrink: 0,
        ...t(16, { fontWeight: 600, color: disabled ? C.onDisabled : '#ffffff', lineHeight: 1 }),
      }}
    >
      {lead}
      {children}
      {icon}
    </span>
  );
}

function Quiet({ children, icon, small, wide, pin }: { children: ReactNode; icon?: ReactNode; small?: boolean; wide?: boolean; pin?: number }) {
  return (
    <span
      data-pin={pin}
      style={{
        ...row(8, { alignItems: 'center', justifyContent: 'center' }),
        height: small ? 36 : 44,
        padding: small ? '0 14px' : '0 18px',
        borderRadius: 10,
        border: `1px solid ${C.line2}`,
        background: C.surface,
        whiteSpace: 'nowrap',
        flex: wide ? 1 : undefined,
        flexShrink: 0,
        ...t(14, { fontWeight: 600, lineHeight: 1 }),
      }}
    >
      {icon}
      {children}
    </span>
  );
}

function Chip({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span style={{ ...row(6, { alignItems: 'center' }), height: 32, padding: '0 12px', borderRadius: 8, border: `1px solid ${C.line2}`, background: C.surface, whiteSpace: 'nowrap', flexShrink: 0, ...t(14, { fontWeight: 500, lineHeight: 1 }) }}>
      {icon}
      {children}
    </span>
  );
}

function Tag({ children, tone = 'grey', icon }: { children: ReactNode; tone?: 'grey' | 'primary' | 'success' | 'warn' | 'white'; icon?: ReactNode }) {
  const m = { grey: [C.canvas, C.ink2], primary: [C.tint, C.primaryInk], success: [C.successTint, C.success], warn: [C.warnTint, C.warn], white: ['rgba(255,255,255,0.92)', C.ink] }[tone];
  return (
    <span style={{ ...row(4, { alignItems: 'center' }), height: 24, padding: '0 8px', borderRadius: 6, background: m[0], whiteSpace: 'nowrap', flexShrink: 0, ...t(12, { fontWeight: 600, color: m[1], lineHeight: 1 }) }}>
      {icon}
      {children}
    </span>
  );
}

/** an AI note, Banani-style: tinted, with a sparkle and a bold lead-in */
function Insight({ lead, children, pin, card }: { lead: string; children: ReactNode; pin?: number; card?: boolean }) {
  if (card)
    return (
      <div data-pin={pin} style={{ ...col(8), padding: 16, borderRadius: 12, background: C.surface, border: `1px solid ${C.line}` }}>
        <span style={{ ...row(8, { alignItems: 'center' }), ...t(16, { fontWeight: 600 }) }}>
          <Sparkles size={16} color={C.primary} />
          {lead}
        </span>
        <span style={t(14, { color: C.ink2 })}>{children}</span>
      </div>
    );
  return (
    <div data-pin={pin} style={{ ...row(12, { alignItems: 'flex-start' }), padding: '14px 16px', borderRadius: 12, background: C.tint }}>
      <span style={{ ...center, width: 28, height: 28, borderRadius: 8, background: C.surface }}>
        <Sparkles size={16} color={C.primary} />
      </span>
      <span style={t(14, { flex: 1, minWidth: 0, paddingTop: 4 })}>
        <span style={{ fontWeight: 600 }}>{lead} </span>
        {children}
      </span>
    </div>
  );
}

function Heading({ title, sub }: { title: string; sub: ReactNode }) {
  return (
    <div style={col(8)}>
      <span style={t(28, { fontWeight: 700 })}>{title}</span>
      <span style={t(16, { color: C.ink2 })}>{sub}</span>
    </div>
  );
}

/* ---------- the frame of every desktop screen ---------- */

const STEPS = ['Product', 'Script', 'Tone', 'Presenter', 'Review'];
const RAIL_W = 72;
const COL_W = 520;

function Rail() {
  const item = (icon: ReactNode, on?: boolean) => <span style={{ ...center, width: 40, height: 40, borderRadius: 10, background: on ? C.tint : undefined }}>{icon}</span>;
  return (
    <div style={{ ...col(8, { alignItems: 'center' }), width: RAIL_W, flexShrink: 0, padding: '14px 0 20px', background: C.surface, borderRight: `1px solid ${C.line}` }}>
      <span style={{ ...center, width: 36, height: 36, borderRadius: 10, background: C.ink }}>
        <Clapperboard size={18} color="#ffffff" />
      </span>
      <span style={{ height: 20 }} />
      {item(<Plus size={20} color={C.primary} strokeWidth={2.25} />, true)}
      {item(<FolderOpen size={20} color={C.ink2} />)}
      {item(<Images size={20} color={C.ink2} />)}
      {item(<LayoutTemplate size={20} color={C.ink2} />)}
      <span style={{ flex: 1 }} />
      {item(<Settings size={20} color={C.ink2} />)}
      <span style={{ ...center, width: 32, height: 32, borderRadius: 16, background: '#E9E3D8', ...t(12, { fontWeight: 700, color: '#5B4A35', lineHeight: 1 }) }}>LM</span>
    </div>
  );
}

function Stepper({ cur, pin }: { cur: number; pin?: number }) {
  return (
    <div data-pin={pin} style={{ ...row(4, { alignItems: 'center' }), padding: 4, borderRadius: 999, background: '#F1F2F5' }}>
      {STEPS.map((s, i) => {
        const n = i + 1;
        const st = n < cur ? 'done' : n === cur ? 'on' : 'off';
        return (
          <span key={s} style={{ ...row(8, { alignItems: 'center' }), height: 32, padding: '0 14px 0 4px', borderRadius: 999, background: st === 'on' ? C.surface : undefined, boxShadow: st === 'on' ? SHADOW_SOFT : undefined }}>
            {st === 'done' ? (
              <span style={{ ...center, width: 24, height: 24, borderRadius: 12 }}>
                <Check size={14} color={C.success} strokeWidth={3} />
              </span>
            ) : (
              <span style={{ ...center, width: 24, height: 24, borderRadius: 12, background: st === 'on' ? C.primary : undefined, border: st === 'off' ? `1px solid ${C.line2}` : undefined, ...t(12, { fontWeight: 700, color: st === 'on' ? '#ffffff' : C.ink2, lineHeight: 1 }), ...num }}>{n}</span>
            )}
            <span style={t(14, { fontWeight: st === 'on' ? 600 : 500, color: st === 'on' ? C.ink : C.ink2, lineHeight: 1, whiteSpace: 'nowrap' })}>{s}</span>
          </span>
        );
      })}
    </div>
  );
}

function TopBar({ middle, right }: { middle: ReactNode; right: ReactNode }) {
  return (
    <div style={{ ...row(16, { alignItems: 'center' }), height: 64, flexShrink: 0, padding: '0 40px', background: C.surface, borderBottom: `1px solid ${C.line}` }}>
      <span style={row(8, { alignItems: 'center', flex: 1, minWidth: 0 })}>
        <span style={t(14, { color: C.ink2 })}>Projects</span>
        <ChevronRight size={14} color={C.ink3} />
        <span style={t(14, { fontWeight: 600, whiteSpace: 'nowrap' })}>{PROJECT}</span>
      </span>
      {middle}
      <span style={row(16, { alignItems: 'center', justifyContent: 'flex-end', flex: 1, minWidth: 0 })}>{right}</span>
    </div>
  );
}

function Saved({ text = 'Saved', busy }: { text?: string; busy?: boolean }) {
  return (
    <span style={{ ...row(6, { alignItems: 'center' }), ...t(14, { color: C.ink2, whiteSpace: 'nowrap' }) }}>
      {busy ? <LoaderCircle size={16} color={C.ink3} /> : <CircleCheck size={16} color={C.ink3} />}
      {text}
    </span>
  );
}

/**
 * The column's footer is pinned: optional content above, a 48 px action row, then an 8 px gap and a 20 px helper
 * slot, 24 px from the bottom. The primary therefore sits at the same place on every step.
 */
function Footer({ above, left, right, action, help, pin }: { above?: ReactNode; left?: ReactNode; right?: ReactNode; action?: ReactNode; help?: [ReactNode?, ReactNode?]; pin?: number }) {
  return (
    <div style={{ ...col(8), flexShrink: 0, paddingTop: 16 }}>
      {above && <div style={{ ...col(0), paddingBottom: 8 }}>{above}</div>}
      <div data-pin={pin} style={row(12, { alignItems: 'center', height: 48 })}>
        {action ?? (
          <>
            {left}
            <span style={{ flex: 1 }} />
            {right}
          </>
        )}
      </div>
      <div style={row(12, { alignItems: 'center', justifyContent: 'space-between', height: 20 })}>
        <span style={t(14, { color: C.ink2, lineHeight: '20px', ...num })}>{help?.[0]}</span>
        <span style={t(14, { color: C.ink2, lineHeight: '20px', ...num })}>{help?.[1]}</span>
      </div>
    </div>
  );
}

function Shell({ cur, stepPin, column, footer, pane, panePin, bar, gap = 24 }: { cur: number; stepPin?: number; column: ReactNode; footer?: ReactNode; pane: ReactNode; panePin?: number; bar?: { middle: ReactNode; right: ReactNode }; gap?: number }) {
  return (
    <div style={{ ...row(0), width: W, height: H, background: C.canvas, overflow: 'hidden', fontFamily: FONT }}>
      <Rail />
      <div style={col(0, { flex: 1, minWidth: 0 })}>
        <TopBar
          middle={bar?.middle ?? <Stepper cur={cur} pin={stepPin} />}
          right={
            bar?.right ?? (
              <Quiet small>Save draft</Quiet>
            )
          }
        />
        <div style={row(0, { flex: 1, minHeight: 0 })}>
          <div style={{ ...col(0), width: COL_W, flexShrink: 0, padding: '32px 40px 24px', background: C.surface, borderRight: `1px solid ${C.line}`, overflow: 'hidden' }}>
            <div style={col(gap, { flex: 1, minHeight: 0, overflow: 'hidden' })}>{column}</div>
            {footer}
          </div>
          <div data-pin={panePin} style={{ ...col(24, { alignItems: 'center', justifyContent: 'flex-start' }), flex: 1, minWidth: 0, padding: '32px 40px', background: C.pane, overflow: 'hidden' }}>
            {pane}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- the preview: a 9:16 photographic still with a caption ---------- */

const FRAME_W = 288;
const SIDE_W = 240;
const FRAME_H = 512;

function FrameChip({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span style={{ ...row(6, { alignItems: 'center' }), height: 26, padding: '0 10px', borderRadius: 999, background: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap', ...t(12, { fontWeight: 600, lineHeight: 1 }), ...num }}>
      {icon}
      {children}
    </span>
  );
}

function Scrubber({ at, pct, playing, full, dim }: { at: string; pct: number; playing?: boolean; full?: boolean; dim?: boolean }) {
  return (
    <div style={row(10, { alignItems: 'center', opacity: dim ? 0.5 : 1 })}>
      <span style={{ ...center, width: 32, height: 32, borderRadius: 16, background: '#ffffff' }}>{playing ? <Pause size={14} color={C.ink} fill={C.ink} /> : <Play size={14} color={C.ink} fill={C.ink} />}</span>
      <span style={t(12, { fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap', ...num })}>{at} / 0:12</span>
      <span style={{ flex: 1, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.35)', display: 'flex' }}>
        <span style={{ width: `${pct}%`, background: '#ffffff', borderRadius: 2 }} />
      </span>
      {full && (
        <span style={row(10, { alignItems: 'center' })}>
          <Captions size={16} color="#ffffff" />
          <Volume2 size={16} color="#ffffff" />
          <Maximize2 size={16} color="#ffffff" />
        </span>
      )}
    </div>
  );
}

/** captions are broken by hand into two balanced lines, so nothing widows */
/** captions, volume and fullscreen as a small frosted pill at the top right, so the scrubber gets the full width */
function PlayerTools() {
  return (
    <span style={{ ...row(10, { alignItems: 'center' }), height: 26, padding: '0 10px', borderRadius: 999, background: 'rgba(255,255,255,0.9)' }}>
      <Volume2 size={14} color={C.ink} />
      <Maximize2 size={14} color={C.ink} />
    </span>
  );
}

function Caption({ lines, empty, wave }: { lines: string[]; empty?: boolean; wave?: boolean }) {
  return (
    <span style={{ ...col(8, { alignItems: 'center' }), alignSelf: 'center', padding: '10px 14px', borderRadius: 12, background: empty ? 'rgba(14,17,32,0.55)' : C.scrim, border: empty ? '1.5px dashed rgba(255,255,255,0.9)' : undefined }}>
      {wave && <Wave />}
      <span style={col(0, { alignItems: 'center' })}>
        {lines.map((l) => (
          <span key={l} style={t(15, { fontWeight: 600, lineHeight: 1.35, color: '#ffffff', whiteSpace: 'nowrap' })}>
            {l}
          </span>
        ))}
      </span>
    </span>
  );
}

const WAVE = [4, 8, 14, 10, 18, 24, 16, 22, 12, 18, 26, 14, 8, 16, 20, 12, 6, 12, 6, 8, 4, 8, 12];
function Wave() {
  return (
    <span style={row(3, { alignItems: 'center', justifyContent: 'center', height: 28 })}>
      {WAVE.map((h, i) => (
        <span key={i} style={{ width: 4, height: h, borderRadius: 2, background: i < 8 ? '#ffffff' : 'rgba(255,255,255,0.5)' }} />
      ))}
    </span>
  );
}

const SCRIM_TOP_BOTTOM = 'linear-gradient(180deg, rgba(10,8,20,0.28) 0%, rgba(10,8,20,0) 20%, rgba(10,8,20,0) 48%, rgba(10,8,20,0.78) 100%)';

function Frame({
  pic,
  pos = 'center',
  chips,
  caption,
  empty,
  scrub,
  overlay,
  dim,
  blur,
  zoom,
  wave,
  pin,
}: {
  pic: Pic;
  pos?: string;
  chips: [ReactNode, ReactNode];
  caption?: string[];
  empty?: boolean;
  scrub?: { at: string; pct: number; playing?: boolean; full?: boolean; dim?: boolean };
  overlay?: ReactNode;
  dim?: boolean;
  /** zoom into the photo (background-size as a multiple of the frame width) */
  zoom?: number;
  /** blur and dim the still behind the content, for a scene with nothing in it yet */
  blur?: boolean;
  wave?: boolean;
  pin?: number;
}) {
  const layers = [SCRIM_TOP_BOTTOM, ...(dim ? ['linear-gradient(rgba(10,8,20,0.45), rgba(10,8,20,0.45))'] : []), `url(${src(pic)})`];
  return (
    <div
      data-pin={pin}
      style={{
        ...col(0),
        width: FRAME_W,
        height: FRAME_H,
        flexShrink: 0,
        borderRadius: 18,
        backgroundImage: layers.join(', '),
        backgroundSize: layers.map((l) => (l.startsWith('url') ? (zoom ? `${zoom * 100}% auto` : 'cover') : '100% 100%')).join(', '),
        backgroundPosition: layers.map((l) => (l.startsWith('url') ? pos : 'center')).join(', '),
        backgroundRepeat: 'no-repeat',
        boxShadow: SHADOW_FRAME,
        overflow: 'hidden',
      }}
    >
      <div style={{ ...col(0), flex: 1, padding: 14, ...(blur ? { backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', background: 'rgba(14,12,30,0.42)' } : {}) }}>
        <div style={row(8, { alignItems: 'center', justifyContent: 'space-between' })}>
          {chips[0]}
          {chips[1]}
        </div>
        <span style={{ flex: 1 }} />
        <div style={col(14)}>
          {overlay ?? (
            <>
              {caption && <Caption lines={caption} empty={empty} wave={wave} />}
              {scrub && <Scrubber {...scrub} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- scenes beside the frame ---------- */

type Thumb = 'product' | 'macro' | 'emma' | 'empty' | 'building' | 'end' | 'waiting';

function Mini({ kind, w = 64, dim }: { kind: Thumb; w?: number; dim?: boolean }) {
  const h = Math.round((w * 16) / 9);
  const r = 8;
  const base: CSSProperties = { ...center, width: w, height: h, borderRadius: r, overflow: 'hidden', opacity: dim ? 0.5 : 1 };
  if (kind === 'empty')
    return (
      <span style={{ ...base, border: `1.5px dashed ${C.line2}`, background: C.surface }}>
        <Pencil size={14} color={C.ink3} />
      </span>
    );
  if (kind === 'waiting')
    /* a scene that has its words but hasn't been built yet: muted, a clock, never the pencil */
    return (
      <span style={{ ...base, background: C.canvas, border: `1px solid ${C.line}` }}>
        <Clock size={14} color={C.ink3} />
      </span>
    );
  if (kind === 'building')
    return (
      <span style={{ ...base, background: `repeating-linear-gradient(135deg, ${C.tint} 0 6px, ${C.surface} 6px 12px)`, border: `1px solid ${C.tint2}` }}>
        <LoaderCircle size={14} color={C.primary} />
      </span>
    );
  if (kind === 'end')
    /* a mini end card: the product shot with a dark foot and a Shop pill, clear of the sides */
    return (
      <span
        style={{
          ...base,
          alignItems: 'flex-end',
          paddingBottom: 10,
          backgroundImage: `linear-gradient(180deg, rgba(14,12,30,0) 45%, rgba(14,12,30,0.85) 100%), url(${src('product')})`,
          backgroundSize: '100% 100%, cover',
          backgroundPosition: `center, ${PRODUCT_POS}`,
        }}
      >
        <span style={{ height: 20, padding: '0 8px', borderRadius: 6, background: '#ffffff', ...center, ...t(12, { fontWeight: 600, lineHeight: 1, whiteSpace: 'nowrap' }) }}>Shop</span>
      </span>
    );
  if (kind === 'macro') return <span style={{ ...base, ...photo('product', w, h, MACRO) }} />;
  const pos = kind === 'product' ? PRODUCT_POS : 'center 25%';
  const pic: Pic = kind === 'emma' ? 'emma' : 'product';
  return <span style={{ ...base, ...photo(pic, w, h, { pos, zoom: kind === 'emma' ? undefined : 1.25 }) }} />;
}

interface Scene {
  n: number;
  label: string;
  time: string;
  thumb: Thumb;
  status: ReactNode;
  dim?: boolean;
}

function SceneRow({ s, on }: { s: Scene; on?: boolean }) {
  return (
    <div style={{ ...row(14, { alignItems: 'center' }), padding: '10px 12px', borderRadius: 12, background: C.surface, border: on ? `1.5px solid ${C.primary}` : `1px solid ${C.line}`, boxShadow: on ? RING : undefined }}>
      <Mini kind={s.thumb} dim={s.dim} />
      <div style={col(4, { flex: 1, minWidth: 0 })}>
        <span style={row(8, { alignItems: 'baseline', justifyContent: 'space-between' })}>
          <span style={t(16, { fontWeight: 600, whiteSpace: 'nowrap' })}>{s.label}</span>
        </span>
        <span style={t(14, { color: C.ink2, whiteSpace: 'nowrap', ...num })}>{s.time}</span>
        <span style={{ ...row(6, { alignItems: 'center' }), ...t(14, { color: '#3E4351' }), ...ell }}>{s.status}</span>
      </div>
    </div>
  );
}

function Scenes({ items, on, title = 'Scenes', pin }: { items: Scene[]; on?: number; title?: string; pin?: number }) {
  return (
    <div data-pin={pin} style={col(12)}>
      <SideTitle>{title}</SideTitle>
      {items.map((s) => (
        <SceneRow key={s.n} s={s} on={on === s.n} />
      ))}
    </div>
  );
}

/** the one cost phrase used everywhere before and during the render */
const COST = '15 credits · 105 left after';

function Summary({ rows, pin, cost }: { rows: [string, ReactNode][]; pin?: number; cost?: 'To generate' | 'Cost' }) {
  return (
    <div data-pin={pin} style={{ ...col(12), padding: '16px 18px', borderRadius: 12, background: C.surface, border: `1px solid ${C.line}` }}>
      {cost && (
        <span style={col(2)}>
          <span style={t(14, { color: C.ink2 })}>{cost}</span>
          <span style={t(14, { fontWeight: 600, ...num })}>{COST}</span>
          <span style={t(14, { color: C.ink2 })}>Charged when it finishes</span>
        </span>
      )}
      {rows.map(([k, v]) => (
        <span key={k} style={row(12, { alignItems: 'baseline', justifyContent: 'space-between' })}>
          <span style={t(14, { color: C.ink2, whiteSpace: 'nowrap' })}>{k}</span>
          <span style={t(14, { fontWeight: 600, whiteSpace: 'nowrap', ...num })}>{v}</span>
        </span>
      ))}
    </div>
  );
}

/** the 18 px label that heads both pane columns, at the same y on every screen */
function SideTitle({ children, state }: { children: ReactNode; state?: ReactNode }) {
  return (
    <span style={row(8, { alignItems: 'center', justifyContent: 'space-between', height: 35 })}>
      <span style={t(18, { fontWeight: 600, whiteSpace: 'nowrap' })}>{children}</span>
      {state && <span style={t(14, { color: C.ink2, whiteSpace: 'nowrap', ...num })}>{state}</span>}
    </span>
  );
}
/** the pane: frame column (label + 9:16 frame) and side column, both top-aligned and fixed in place */
function Stage({ label, state, frame, side }: { label: string; state: ReactNode; frame: ReactNode; side: ReactNode }) {
  return (
    <div style={row(32, { alignItems: 'flex-start' })}>
      <div style={col(12, { width: FRAME_W, flexShrink: 0 })}>
        <SideTitle state={state}>{label}</SideTitle>
        {frame}
      </div>
      <div style={col(20, { width: SIDE_W, flexShrink: 0 })}>{side}</div>
    </div>
  );
}

/* ---------- script lines ---------- */

function Line({ n, label, time, children, focused, empty, pin, aside, tools }: { n: number; label: string; time: string; children: ReactNode; focused?: boolean; empty?: boolean; pin?: number; aside?: ReactNode; tools?: ReactNode }) {
  return (
    <div
      data-pin={pin}
      style={{
        ...col(10),
        padding: 20,
        borderRadius: 12,
        background: empty ? '#FAFAFC' : C.surface,
        border: focused ? `1.5px solid ${C.primary}` : empty ? `1.5px dashed ${C.line2}` : `1px solid ${C.line}`,
        boxShadow: focused ? RING : undefined,
      }}
    >
      <span style={row(10, { alignItems: 'center' })}>
        <span style={{ ...center, width: 22, height: 22, borderRadius: 11, background: focused ? C.tint : C.canvas, ...t(12, { fontWeight: 700, color: focused ? C.primaryInk : C.ink2, lineHeight: 1 }), ...num }}>{n}</span>
        <span style={t(18, { fontWeight: 600 })}>{label}</span>
        <span style={t(12, { color: C.ink2, ...num })}>{time}</span>
        <span style={{ flex: 1 }} />
        {aside}
      </span>
      {children}
      {tools}
    </div>
  );
}

/** Undo names the last action; the arrows step through this line's versions. One history. */
function History({ action, at, of, pin }: { action: string; at: number; of: number; pin?: number }) {
  return (
    <span data-pin={pin} style={row(10, { alignItems: 'center' })}>
      <span style={{ ...row(6, { alignItems: 'center' }), ...t(14, { fontWeight: 600, whiteSpace: 'nowrap' }) }}>
        <Undo2 size={16} color={C.ink} />
        Undo {action}
      </span>
      <span style={{ width: 1, height: 16, background: C.line2 }} />
      <span style={{ ...row(2, { alignItems: 'center' }), ...t(12, { color: C.ink2, whiteSpace: 'nowrap', ...num }) }}>
        <ChevronLeft size={14} color={at > 1 ? C.ink : C.line2} />
        {at}/{of}
        <ChevronRight size={14} color={at < of ? C.ink : C.line2} />
      </span>
    </span>
  );
}

/* ---------- 1 · Script ---------- */

const CHIP_916 = <FrameChip key="b">9:16</FrameChip>;

function ScriptScreen() {
  return (
    <Shell
      cur={2}
      stepPin={6}
      panePin={1}
      gap={20}
      column={
        <>
          <Heading title="Write what they’ll say" sub="Three short lines make a 12-second ad." />
          <div style={col(16)}>
            <Line
              n={1}
              label="Hook"
              time="0–5 s"
              focused
              aside={<History pin={2} action="rewrite" at={2} of={2} />}
              tools={
                <span style={row(8, { alignItems: 'center', paddingTop: 2 })}>
                  <Chip>Shorter</Chip>
                  <Chip>More casual</Chip>
                  <Chip icon={<Sparkles size={14} color={C.primary} />}>Rewrite</Chip>
                </span>
              }
            >
              <span style={t(16, balance)}>{HOOK}</span>
            </Line>
            <Line n={2} label="Benefit" time="5–9 s" empty pin={3} aside={<Tag tone="warn">Needs your words</Tag>}>
              <span style={t(16, { color: C.ink3 })}>Your key benefit</span>
              <span style={t(14, { color: C.ink2 })}>We won’t guess product claims.</span>
            </Line>
            <Line n={3} label="Call to action" time="9–12 s">
              <span style={t(16)}>{CTA}</span>
            </Line>
          </div>
        </>
      }
      footer={
        <Footer
          left={
            <Quiet pin={5} icon={<RefreshCw size={16} />}>
              Redraft AI lines
            </Quiet>
          }
          right={
            <Primary pin={4} icon={<ArrowRight size={18} />}>
              Continue to tone
            </Primary>
          }
          help={[undefined, '1 line left to write']}
        />
      }
      pane={
        <>
          <Stage
            label="Preview"
            state="Draft preview · no credits"
            frame={<Frame pin={9} pic="emma" pos="center 25%" chips={[<FrameChip key="a">Draft</FrameChip>, CHIP_916]} caption={HOOK_CAP} scrub={{ at: '0:00', pct: 0 }} />}
            side={
              <>
                <Scenes
                  pin={8}
                  on={1}
                  items={[
                    { n: 1, label: 'Hook', time: '0–5 s', thumb: 'emma', status: 'Emma to camera' },
                    { n: 2, label: 'Benefit', time: '5–9 s', thumb: 'empty', status: 'Bottle close-up' },
                    { n: 3, label: 'Call to action', time: '9–12 s', thumb: 'end', status: 'End card' },
                  ]}
                />
                <Insight pin={7} card lead="From your photo">
                  Amber glass dropper, warm natural light. We drafted lines 1 and 3 for you.
                </Insight>
              </>
            }
          />
        </>
      }
    />
  );
}

/* ---------- 2 · Script after Redraft AI lines ---------- */

function RedraftScreen() {
  return (
    <Shell
      cur={2}
      gap={20}
      column={
        <>
          <Heading title="Write what they’ll say" sub="Three short lines make a 12-second ad." />
          <div data-pin={1} style={{ ...row(12, { alignItems: 'center' }), padding: '12px 16px', borderRadius: 12, background: C.successTint }}>
            <span style={{ ...center, width: 28, height: 28, borderRadius: 8, background: C.surface }}>
              <RefreshCw size={16} color={C.success} />
            </span>
            <span style={col(0, { flex: 1, minWidth: 0 })}>
              <span style={t(16, { fontWeight: 600 })}>Redrafted 2 lines</span>
              <span style={t(14, { color: C.ink2 })}>Your benefit line was kept.</span>
            </span>
            <span style={{ ...row(6, { alignItems: 'center' }), height: 36, padding: '0 12px', borderRadius: 8, background: C.surface, ...t(14, { fontWeight: 600, lineHeight: 1, whiteSpace: 'nowrap' }) }}>
              <Undo2 size={16} />
              Undo redraft
            </span>
          </div>
          <div data-pin={2} style={col(16)}>
            <Line n={1} label="Hook" time="0–5 s" aside={<Tag tone="primary" icon={<Sparkles size={12} />}>Redrafted</Tag>}>
              <span style={t(16)}>{HOOK_R}</span>
            </Line>
            <Line n={2} label="Benefit" time="5–9 s" pin={3} aside={<Tag icon={<Pencil size={12} />}>Your line, kept</Tag>}>
              <span style={t(16)}>{MINE}</span>
            </Line>
            <Line n={3} label="Call to action" time="9–12 s" aside={<Tag tone="primary" icon={<Sparkles size={12} />}>Redrafted</Tag>}>
              <span style={t(16)}>{CTA_R}</span>
            </Line>
          </div>
        </>
      }
      footer={
        <Footer
          left={<Quiet icon={<RefreshCw size={16} />}>Redraft AI lines</Quiet>}
          right={
            <Primary pin={5} icon={<ArrowRight size={18} />}>
              Continue to tone
            </Primary>
          }
          
        />
      }
      pane={
        <>
          <Stage
            label="Preview"
            state="Playing scene 2"
            frame={<Frame pic="product" pos={MACRO.pos} zoom={MACRO.zoom} chips={[<FrameChip key="a">Draft</FrameChip>, CHIP_916]} caption={[MINE]} scrub={{ at: '0:06', pct: 50, playing: true }} />}
            side={
              <>
                <Scenes
                  pin={4}
                  on={2}
                  items={[
                    { n: 1, label: 'Hook', time: '0–5 s', thumb: 'emma', status: 'Emma to camera' },
                    { n: 2, label: 'Benefit', time: '5–9 s', thumb: 'macro', status: 'Bottle close-up' },
                    { n: 3, label: 'Call to action', time: '9–12 s', thumb: 'end', status: 'End card' },
                  ]}
                />
                <Summary
                  rows={[
                    ['Format', '9:16 vertical'],
                    ['To generate', '15 credits'],
                  ]}
                />
              </>
            }
          />
        </>
      }
    />
  );
}

/* ---------- 3 · Presenter & voice ---------- */

const PRESENTERS: { who: Who; name: string; lang: string; trait: string }[] = [
  { who: 'emma', name: 'Emma', lang: 'UK', trait: 'Warm, natural' },
  { who: 'mei', name: 'Mei', lang: 'US', trait: 'Cool, measured' },
  { who: 'kwame', name: 'Kwame', lang: 'US', trait: 'Bright, casual' },
  { who: 'ada', name: 'Ada', lang: 'NG', trait: 'Friendly, relaxed' },
  { who: 'leo', name: 'Leo', lang: 'UK', trait: 'Easy, upbeat' },
  { who: 'rosa', name: 'Rosa', lang: 'US', trait: 'Clear, confident' },
];
const CARD_W = 136;
/** one light warm wash over every portrait, so six different shoots read as one cast */
const CAST_GRADE = 'linear-gradient(rgba(214,158,104,0.16), rgba(120,70,30,0.08))';
const PHOTO_H = 166; // about 3:4
/** where each photo sits so the head has about 12% headroom */
const CARD_POS: Record<Who, string> = { emma: 'center 18%', mei: 'center 30%', kwame: 'center 0%', ada: 'center 20%', leo: 'center 10%', rosa: 'center 14%' };

function PresenterCard({ p, on, playing, pin, playPin }: { p: (typeof PRESENTERS)[number]; on?: boolean; playing?: boolean; pin?: number; playPin?: number }) {
  return (
    <div data-pin={pin} style={{ ...col(0), width: CARD_W, borderRadius: 12, overflow: 'hidden', background: C.surface, border: on ? `2px solid ${C.primary}` : `1px solid ${C.line}`, boxShadow: on ? RING : undefined }}>
      <div style={{ ...col(0, { justifyContent: 'space-between' }), ...photo(PIC[p.who], '100%', PHOTO_H, { pos: CARD_POS[p.who] }), backgroundImage: `${CAST_GRADE}, url(${src(PIC[p.who])})`, backgroundSize: '100% 100%, cover', backgroundPosition: `center, ${CARD_POS[p.who]}`, padding: 8 }}>
        <span style={row(0, { justifyContent: 'flex-end', height: 22 })}>
          {on && (
            <span style={{ ...center, width: 22, height: 22, borderRadius: 11, background: C.primary, border: '2px solid #ffffff' }}>
              <Check size={11} color="#ffffff" strokeWidth={3} />
            </span>
          )}
        </span>
        <span style={row(6, { alignItems: 'center', justifyContent: 'space-between' })}>
          {on ? <Tag tone="white">Suggested</Tag> : playing ? <Tag tone="white">Playing</Tag> : <span />}
          <span data-pin={playPin} style={{ ...center, width: 32, height: 32, borderRadius: 16, background: playing ? C.tint : 'rgba(255,255,255,0.94)', boxShadow: SHADOW_SOFT }}>
            {playing ? <Pause size={13} color={C.primary} fill={C.primary} /> : <Play size={13} color={C.ink} fill={C.ink} />}
          </span>
        </span>
      </div>
      <div style={{ ...col(0), padding: '8px 12px 10px' }}>
        <span style={row(6, { alignItems: 'baseline' })}>
          <span style={t(16, { fontWeight: 600 })}>{p.name}</span>
          <span style={t(14, { color: C.ink2 })}>{p.lang}</span>
        </span>
        <span style={t(14, { color: C.ink2, ...ell })}>{p.trait}</span>
      </div>
    </div>
  );
}

function PresenterScreen() {
  return (
    <Shell
      cur={4}
      gap={20}
      column={
        <>
          <Heading title="Choose who presents" sub="Play a voice to hear it. It won’t change your pick." />
          <div style={col(12)}>
            <div style={row(16)}>
              <PresenterCard p={PRESENTERS[0]} on pin={4} />
              <PresenterCard p={PRESENTERS[1]} playing playPin={2} />
              <PresenterCard p={PRESENTERS[2]} />
            </div>
            <div style={row(16)}>
              <PresenterCard p={PRESENTERS[3]} />
              <PresenterCard p={PRESENTERS[4]} />
              <PresenterCard p={PRESENTERS[5]} />
            </div>
          </div>
        </>
      }
      footer={
        <Footer
          left={
            <Quiet pin={3} icon={<Search size={16} />}>
              Browse all 240
            </Quiet>
          }
          right={<Primary icon={<ArrowRight size={18} />}>Continue with Emma</Primary>}
        />
      }
      pane={
        <>
          <Stage
            label="Voice preview"
            state="Playing Mei"
            frame={
              <Frame
                pin={6}
                pic="mei"
                pos="center 24%"
                wave
                chips={[
                  <FrameChip key="a" icon={<Volume2 size={12} />}>
                    Voice sample
                  </FrameChip>,
                  CHIP_916,
                ]}
                caption={HOOK_R_CAP}
                scrub={{ at: '0:02', pct: 17, playing: true }}
              />
            }
            side={
              <>
                <div style={col(12)}>
                <SideTitle>Presenter</SideTitle>
                <div data-pin={5} style={{ ...col(12), padding: 16, borderRadius: 12, background: C.surface, border: `1px solid ${C.line}` }}>
                  <span style={row(12, { alignItems: 'center' })}>
                    <span style={face('mei', 40)} />
                    <span style={col(0, { flex: 1, minWidth: 0 })}>
                      <span style={t(16, { fontWeight: 600 })}>Now playing</span>
                      <span style={t(14, { color: C.ink2, ...num })}>Mei reading the hook</span>
                    </span>
                  </span>
                  <span style={{ display: 'flex' }}>
                    <Quiet small wide>
                      Use Mei instead
                    </Quiet>
                  </span>
                </div>
                </div>
                <Insight pin={1} card lead="Why Emma">
                  Her warm, natural look matches your product photo, and her calm pace suits Luxury Cinematic.
                </Insight>
                <Summary
                  pin={7}
                  rows={[
                    ['Tone', 'Luxury Cinematic'],
                    ['To generate', '15 credits'],
                  ]}
                />
              </>
            }
          />
        </>
      }
    />
  );
}

/* ---------- 4 · Review & generate, a line still empty ---------- */

/** the product photo graded warm: the Luxury Cinematic look, as the tone's thumbnail */
/** the tone as a mood swatch: warm champagne light falling into deep brown */
function ToneThumb({ s }: { s: number }) {
  return <span style={{ width: s, height: s, borderRadius: 8, flexShrink: 0, background: 'radial-gradient(70% 60% at 30% 25%, rgba(255,226,180,0.9) 0%, rgba(255,226,180,0) 70%), linear-gradient(160deg, #E9A75A 0%, #A8622E 45%, #3A2216 100%)' }} />;
}

function ReviewRow({ thumb, label, value, last }: { thumb: ReactNode; label: string; value: string; last?: boolean }) {
  return (
    <div style={{ ...row(14, { alignItems: 'center' }), height: 64, padding: '0 16px', borderBottom: last ? undefined : `1px solid ${C.line}` }}>
      {thumb}
      <span style={col(0, { flex: 1, minWidth: 0 })}>
        <span style={t(13, { color: C.ink2 })}>{label}</span>
        <span style={t(15, { fontWeight: 600, ...ell })}>{value}</span>
      </span>
      <span style={t(14, { fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: C.line2 })}>Edit</span>
    </div>
  );
}

function ReviewScreen() {
  const n = (k: number, warn?: boolean) => <span style={t(14, { fontWeight: 700, color: warn ? C.warn : C.ink2, width: 12, flexShrink: 0, ...num })}>{k}</span>;
  return (
    <Shell
      cur={5}
      panePin={5}
      gap={20}
      column={
        <>
          <Heading title="Review and generate" sub="Check everything before you generate." />
          <div data-pin={6} style={{ ...col(0), borderRadius: 12, border: `1px solid ${C.line}`, flexShrink: 0 }}>
            <ReviewRow thumb={<span style={bottle(44)} />} label="Product" value="Luxe Serum, amber dropper" />
            <ReviewRow thumb={<ToneThumb s={44} />} label="Tone" value="Luxury Cinematic" />
            <ReviewRow thumb={<span style={photo('emma', 44, 44, { pos: '48% 22%', zoom: 1.5 }, { borderRadius: 8 })} />} label="Presenter" value="Emma · warm, natural" last />
          </div>
          <div style={{ ...col(12), padding: 20, borderRadius: 12, border: `1px solid ${C.line}`, flexShrink: 0 }}>
            <span style={row(8, { alignItems: 'center', justifyContent: 'space-between' })}>
              <span style={t(18, { fontWeight: 600 })}>What Emma will say</span>
              <span data-pin={1} style={{ display: 'flex' }}>
                <Tag tone="warn" icon={<CircleAlert size={12} />}>
                  1 line empty
                </Tag>
              </span>
            </span>
            <span style={row(10, { alignItems: 'baseline' })}>
              {n(1)}
              <span style={t(16, balance)}>{HOOK}</span>
            </span>
            <div data-pin={4} style={row(10, { alignItems: 'center' })}>
              {n(2, true)}
              <span style={{ flex: 1, ...row(8, { alignItems: 'center' }), height: 44, padding: '0 14px', borderRadius: 10, border: `1.5px solid ${C.primary}`, boxShadow: RING, ...t(16, { color: C.ink3 }) }}>
                <span style={{ width: 1.5, height: 20, background: C.ink }} />
                Type your key benefit
              </span>
            </div>
            <span style={row(10, { alignItems: 'baseline' })}>
              {n(3)}
              <span style={t(16)}>{CTA}</span>
            </span>
          </div>
        </>
      }
      footer={
        <Footer
          above={
            <span data-pin={3} style={{ ...row(12, { alignItems: 'baseline', justifyContent: 'space-between' }), padding: '12px 0', borderTop: `1px solid ${C.line}` }}>
              <span style={t(16, { fontWeight: 600 })}>To generate</span>
              <span style={t(16, { color: C.ink2, ...num })}>
                <span style={{ fontWeight: 700, color: C.ink }}>15 credits</span> · 105 left after
              </span>
            </span>
          }
          action={
            <Primary pin={2} wide disabled lead={<Pencil size={16} />}>
              Add your benefit line to generate
            </Primary>
          }
          help={['Charged when it finishes']}
        />
      }
      pane={
        <>
          <Stage
            label="Draft preview · no credits"
            state="Scene 2"
            frame={<Frame pic="emma" pos="center 25%" dim chips={[<FrameChip key="a">Draft</FrameChip>, CHIP_916]} caption={['Benefit line is empty']} empty scrub={{ at: '0:06', pct: 50, dim: true }} />}
            side={
              <>
                <Scenes
                  on={2}
                  items={[
                    { n: 1, label: 'Hook', time: '0–5 s', thumb: 'emma', status: 'Emma to camera' },
                    { n: 2, label: 'Benefit', time: '5–9 s', thumb: 'empty', status: 'Bottle close-up' },
                    { n: 3, label: 'Call to action', time: '9–12 s', thumb: 'end', status: 'End card' },
                  ]}
                />
                <Summary
                  rows={[
                    ['Draft', '2 of 3 scenes'],
                    ['Length', '12 s'],
                  ]}
                />
              </>
            }
          />
        </>
      }
    />
  );
}

/* ---------- 5 · Rendering (after Generate) ---------- */

function RenderStage({ label, st, meta }: { label: string; st: 'done' | 'now' | 'wait'; meta: string }) {
  return (
    <div style={row(12, { alignItems: 'center', height: 36 })}>
      {st === 'done' ? (
        <span style={{ ...center, width: 28, height: 28, borderRadius: 14, background: C.successTint }}>
          <Check size={14} color={C.success} strokeWidth={3} />
        </span>
      ) : st === 'now' ? (
        <span style={{ ...center, width: 28, height: 28, borderRadius: 14, background: C.tint }}>
          <LoaderCircle size={16} color={C.primary} />
        </span>
      ) : (
        <span style={{ ...center, width: 28, height: 28, borderRadius: 14, border: `1.5px solid ${C.line2}` }} />
      )}
      <span style={t(16, { fontWeight: st === 'now' ? 600 : 400, color: st === 'wait' ? C.ink2 : C.ink, flex: 1 })}>{label}</span>
      <span style={t(14, { color: st === 'now' ? C.ink : C.ink2, fontWeight: st === 'now' ? 600 : 400, ...num })}>{meta}</span>
    </div>
  );
}

function RenderingScreen() {
  return (
    <Shell
      cur={6}
      gap={20}
      bar={{ middle: <Stepper cur={5} />, right: <Saved busy text="Rendering 58%" /> }}
      column={
        <>
          <Heading title="Rendering your video" sub="About 2 minutes. You can leave, we’ll save it to Projects." />
          <div data-pin={1} style={{ ...col(14), padding: 20, borderRadius: 12, border: `1px solid ${C.line}` }}>
            <span style={row(8, { alignItems: 'baseline', justifyContent: 'space-between' })}>
              <span style={t(32, { fontWeight: 700, ...num })}>58%</span>
              <span style={t(14, { color: C.ink2, ...num })}>About 1 min left</span>
            </span>
            <span style={{ height: 8, borderRadius: 4, background: C.tint, display: 'flex' }}>
              <span style={{ width: '58%', borderRadius: 4, background: C.primary }} />
            </span>
            <div style={{ ...col(4), paddingTop: 8 }}>
              <RenderStage label="Voice" st="done" meta="Done" />
              <RenderStage label="Lip-sync" st="done" meta="Done" />
              <RenderStage label="Scenes" st="now" meta="In progress" />
              <RenderStage label="Final video" st="wait" meta="Next" />
            </div>
          </div>
          <div data-pin={4} style={col(12)}>
            <span style={t(18, { fontWeight: 600 })}>What happens next</span>
            {[
              [<Info key="c" size={16} color={C.ink2} />, '15 credits · charged when it finishes'],
              [<FolderOpen key="a" size={16} color={C.ink2} />, 'It saves to Projects on its own'],
              [<Download key="b" size={16} color={C.ink2} />, 'Export MP4 or share a link'],
            ].map(([icon, text], k) => (
              <span key={k} style={{ ...row(10, { alignItems: 'center' }), ...t(16) }}>
                {icon}
                {text}
              </span>
            ))}
          </div>
        </>
      }
      footer={
        <Footer
          pin={5}
          left={
            <span data-pin={2} style={t(14, { fontWeight: 600, color: C.ink2, textDecoration: 'underline', textUnderlineOffset: 4, textDecorationColor: C.line2 })}>
              Cancel (no charge)
            </span>
          }
          right={<Quiet icon={<FolderOpen size={16} />}>Go to Projects</Quiet>}
        />
      }
      pane={
        <>
          <Stage
            label="Rendering"
            state="Hook ready"
            frame={
              <Frame
                pin={3}
                pic="emma"
                pos="center 25%"
                chips={[<FrameChip key="a">Rendering</FrameChip>, CHIP_916]}
                overlay={
                  <div style={{ ...col(12), padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.92)' }}>
                    <span style={{ ...row(8, { alignItems: 'center' }), ...t(14, { fontWeight: 600, ...num }) }}>
                      <LoaderCircle size={16} color={C.primary} />
                      Rendering scene 2 of 3
                    </span>
                    <span style={{ height: 4, borderRadius: 2, background: '#E0E7FF', display: 'flex' }}>
                      <span style={{ width: '55%', borderRadius: 2, background: C.primary }} />
                    </span>
                  </div>
                }
              />
            }
            side={
              <>
              <Scenes
                on={2}
                items={[
                  { n: 1, label: 'Hook', time: '0–5 s', thumb: 'emma', status: <><Check size={14} color={C.success} strokeWidth={3} /> Rendered</> },
                  { n: 2, label: 'Benefit', time: '5–9 s', thumb: 'building', status: <span style={{ color: C.ink, fontWeight: 600 }}>Rendering now</span> },
                  { n: 3, label: 'Call to action', time: '9–12 s', thumb: 'end', status: 'Waiting', dim: true },
                ]}
              />
              <Summary
                rows={[
                  ['Format', '9:16 vertical'],
                  ['Length', '12 s'],
                ]}
              />
              </>
            }
          />
        </>
      }
    />
  );
}

/* ---------- 6 · Result ---------- */

function Option({ title, sub, cost, visual }: { title: string; sub: string; cost: string; visual?: ReactNode }) {
  return (
    <div style={{ ...col(12), flex: 1, padding: 16, borderRadius: 12, border: `1px solid ${C.line}`, background: C.surface }}>
      {visual}
      <span style={col(2)}>
        <span style={t(16, { fontWeight: 600 })}>{title}</span>
        <span style={t(14, { color: C.ink2 })}>{sub}</span>
        <span style={t(14, { color: C.ink2, ...num })}>{cost}</span>
      </span>
    </div>
  );
}

function ResultScreen() {
  return (
    <Shell
      cur={6}
      bar={{
        middle: (
          <span style={{ ...row(8, { alignItems: 'center' }), height: 36, padding: '0 14px', borderRadius: 999, background: C.successTint, ...t(14, { fontWeight: 600, color: C.success, lineHeight: 1 }) }}>
            <CircleCheck size={16} color={C.success} />
            Saved to Projects
          </span>
        ),
        right: (
          <span data-pin={3} style={{ display: 'flex' }}>
            <Quiet small icon={<ChevronLeft size={16} />}>
              Back to edit
            </Quiet>
          </span>
        ),
      }}
      column={
        <>
          <div data-pin={1} style={col(20)}>
            <span style={{ ...center, width: 52, height: 52, borderRadius: 26, background: C.successTint }}>
              <Check size={26} color={C.success} strokeWidth={2.5} />
            </span>
            <div style={col(8)}>
              <span style={t(32, { fontWeight: 700 })}>Your video is ready</span>
              <span style={t(16, { color: C.ink2 })}>A 12-second vertical video</span>
            </div>
          </div>
          <div style={col(12)}>
            <span style={{ display: 'flex' }}>
              <Primary pin={2} wide lead={<Download size={18} />}>
                Export MP4
              </Primary>
            </span>
            <span data-pin={5} style={t(14, { color: C.ink2, ...num })}>
              15 credits used · 105 left
            </span>
            <span style={row(12)}>
              <Quiet wide icon={<Link2 size={16} />}>
                Copy share link
              </Quiet>
              <Quiet wide icon={<Captions size={16} />}>
                Captions (.srt)
              </Quiet>
            </span>
          </div>
          <span style={{ height: 1, background: C.line, flexShrink: 0 }} />
          <div data-pin={4} style={col(14)}>
            <span style={col(4)}>
              <span style={t(18, { fontWeight: 600 })}>Try another version</span>
              <span style={t(14, { color: C.ink2 })}>You’ll see the cost before anything renders.</span>
            </span>
            <div style={row(12)}>
              <Option
                title="2 variants"
                sub="Mei and Kwame"
                cost="30 credits"
                visual={
                  <span style={row(8)}>
                    <span style={photo('mei', 72, 96, { pos: 'center 25%' }, { borderRadius: 8 })} />
                    <span style={photo('kwame', 72, 96, { pos: 'center 20%' }, { borderRadius: 8 })} />
                  </span>
                }
              />
              <Option
                title="Edit a copy"
                sub="Keeps this one"
                cost="15 credits"
                visual={
                  <span style={{ ...row(0, { alignItems: 'flex-end', justifyContent: 'flex-end' }), ...photo('emma', 152, 96, { pos: 'center 30%' }, { borderRadius: 8 }), padding: 6 }}>
                    <span style={{ ...center, width: 26, height: 26, borderRadius: 13, background: '#ffffff', boxShadow: SHADOW_SOFT }}>
                      <Pencil size={13} color={C.ink} />
                    </span>
                  </span>
                }
              />
            </div>
          </div>
        </>
      }
      pane={
        <>
          <Stage
            label="Your video"
            state="Final cut"
            frame={<Frame pic="emma" pos="center 25%" chips={[<FrameChip key="a">Final</FrameChip>, <span key="b" style={row(6, { alignItems: 'center' })}><PlayerTools />{CHIP_916}</span>]} caption={HOOK_R_CAP} scrub={{ at: '0:00', pct: 0 }} />}
            side={
              <>
                <Scenes
                  on={1}
                  items={[
                    { n: 1, label: 'Hook', time: '0–5 s', thumb: 'emma', status: 'Emma to camera' },
                    { n: 2, label: 'Benefit', time: '5–9 s', thumb: 'macro', status: 'Bottle close-up' },
                    { n: 3, label: 'Call to action', time: '9–12 s', thumb: 'end', status: 'End card' },
                  ]}
                />
                <Summary
                  pin={6}
                  rows={[
                    ['Resolution', '1080 × 1920'],
                    ['Captions', 'Burned in'],
                  ]}
                />
              </>
            }
          />
        </>
      }
    />
  );
}

/* ---------- 7 · Narrow width: four phones ---------- */

const PH_W = 284;
const PH_H = 640;

function Phone({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div style={col(12, { alignItems: 'center', width: PH_W, flexShrink: 0 })}>
      <div style={{ ...col(0), width: PH_W, height: PH_H, borderRadius: 32, border: `1px solid ${C.line}`, background: C.surface, overflow: 'hidden', boxShadow: '0 24px 48px -24px rgba(28,24,90,0.28)' }}>{children}</div>
      <span style={t(14, { color: C.ink2, textAlign: 'center' })}>{label}</span>
    </div>
  );
}

function PhoneTop({ step, cur, pin }: { step: string; cur: number; pin?: number }) {
  return (
    <div style={{ ...col(12), padding: '20px 16px 14px' }}>
      <span data-pin={pin} style={{ ...row(4, { alignItems: 'center' }), ...t(14, { fontWeight: 600, ...num }) }}>
        <ChevronLeft size={18} />
        {step}
      </span>
      <span style={row(4)}>
        {STEPS.map((s, i) => (
          <span key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: i + 1 <= cur ? C.primary : C.line }} />
        ))}
      </span>
    </div>
  );
}

function Peek({ children, pin }: { children: ReactNode; pin?: number }) {
  return (
    <div data-pin={pin} style={{ ...row(12, { alignItems: 'center' }), padding: '12px 16px', background: C.pane, flexShrink: 0 }}>
      {children}
    </div>
  );
}

function Sticky({ children }: { children: ReactNode }) {
  return <div style={{ ...col(10), padding: '12px 16px 18px', borderTop: `1px solid ${C.line}`, background: C.surface }}>{children}</div>;
}

function PhoneRows({ rows = [['Script', '3 lines'], ['Tone', 'Luxury Cinematic'], ['Presenter', 'Emma']] }: { rows?: string[][] }) {
  return (
    <div style={col(0)}>
      {rows.map(([k, v]) => (
        <span key={k} style={{ ...row(8, { alignItems: 'center' }), height: 48, borderBottom: `1px solid ${C.line}` }}>
          <span style={t(14, { color: C.ink2, width: 72, flexShrink: 0 })}>{k}</span>
          <span style={t(14, { fontWeight: 600, flex: 1, ...ell })}>{v}</span>
          <ChevronRight size={16} color={C.ink3} />
        </span>
      ))}
    </div>
  );
}

/** a 44 × 78 phone thumbnail with an optional centred badge (spinner, failure) */
function PhoneThumb({ pic, pos, badge, gray }: { pic: Pic; pos: string; badge?: ReactNode; gray?: boolean }) {
  return (
    <span style={{ ...center, ...photo(pic, 44, 78, { pos }, { borderRadius: 8, filter: gray ? 'grayscale(1) brightness(1.05)' : undefined }) }}>
      {badge && <span style={{ ...center, width: 26, height: 26, borderRadius: 13, background: '#ffffff', boxShadow: SHADOW_SOFT }}>{badge}</span>}
    </span>
  );
}

function PhoneStep({ n, label, children, focused, empty }: { n: number; label: string; children: ReactNode; focused?: boolean; empty?: boolean }) {
  return (
    <div style={{ ...col(10), padding: '12px 14px 14px', borderRadius: 12, border: focused ? `1.5px solid ${C.primary}` : `1.5px dashed ${C.line2}`, boxShadow: focused ? RING : undefined, background: empty ? '#FAFAFC' : C.surface }}>
      <span style={row(8, { alignItems: 'center' })}>
        <span style={{ ...center, width: 22, height: 22, borderRadius: 11, background: focused ? C.tint : C.canvas, ...t(12, { fontWeight: 700, color: focused ? C.primaryInk : C.ink2, lineHeight: 1 }) }}>{n}</span>
        <span style={t(14, { fontWeight: 600 })}>{label}</span>
      </span>
      {children}
    </div>
  );
}

/** the Review body shared by the building and failed phones */
function PhoneReview() {
  return (
    <div style={{ ...col(12), flex: 1, padding: 16, overflow: 'hidden' }}>
      <span style={t(22, { fontWeight: 700 })}>Review</span>
      {[HOOK_R, MINE, CTA_R].map((l, k) => (
        <span key={l} style={row(10, { alignItems: 'baseline' })}>
          <span style={t(14, { fontWeight: 700, color: C.ink2, width: 10, flexShrink: 0, ...num })}>{k + 1}</span>
          <span style={t(14, pretty)}>{l}</span>
        </span>
      ))}
      <PhoneRows rows={[['Presenter', 'Emma'], ['Tone', 'Luxury Cinematic']]} />
    </div>
  );
}

function MobileScreen() {
  return (
    <div style={{ ...col(24), width: W, height: H, background: C.pane, padding: '28px 24px', overflow: 'hidden', fontFamily: FONT }}>
      <div style={row(16, { alignItems: 'baseline', paddingLeft: 4 })}>
        <span style={t(28, { fontWeight: 700 })}>On a phone</span>
      </div>
      <div style={row(24, { justifyContent: 'center' })}>
        {/* 1 · Script */}
        <Phone label="Script">
          <PhoneTop step="Step 2 of 5" cur={2} pin={2} />
          <Peek pin={1}>
            <Mini kind="emma" w={44} />
            <span style={col(0, { flex: 1 })}>
              <span style={t(14, { fontWeight: 600 })}>Draft preview</span>
              <span style={t(14, { color: C.ink2 })}>No credits</span>
            </span>
            <span style={{ ...center, width: 32, height: 32, borderRadius: 16, background: '#ffffff', boxShadow: SHADOW_SOFT }}>
              <Play size={14} color={C.ink} fill={C.ink} />
            </span>
          </Peek>
          <div style={{ ...col(12), flex: 1, padding: 16, overflow: 'hidden' }}>
            <span style={t(22, { fontWeight: 700 })}>Write what they’ll say</span>
            <PhoneStep n={1} label="Hook" focused>
              <span style={col(0)}>
                {['Glass skin in 15 seconds?', 'Here’s the one step', 'I don’t skip.'].map((l) => (
                  <span key={l} style={t(16, { whiteSpace: 'nowrap' })}>
                    {l}
                  </span>
                ))}
              </span>
              <span style={row(6)}>
                <Chip>Shorter</Chip>
                <Chip icon={<Sparkles size={14} color={C.primary} />}>Rewrite</Chip>
              </span>
              <span style={{ ...row(6, { alignItems: 'center' }), ...t(14, { fontWeight: 600 }) }}>
                <Undo2 size={16} />
                Undo rewrite
              </span>
            </PhoneStep>
            <PhoneStep n={2} label="Benefit" empty>
              <span style={t(14, { color: C.ink3 })}>Your key benefit</span>
            </PhoneStep>
          </div>
          <Sticky>
            <span style={{ display: 'flex' }}>
              <Primary wide icon={<ArrowRight size={18} />}>
                Continue
              </Primary>
            </span>
          </Sticky>
        </Phone>

        {/* 2 · Review, draft building */}
        <Phone label="Building">
          <PhoneTop step="Step 5 of 5" cur={5} />
          <Peek pin={3}>
            <span style={row(6)}>
              <Mini kind="emma" w={44} />
              <Mini kind="building" w={44} />
              <Mini kind="waiting" w={44} />
            </span>
            <span style={t(14, { fontWeight: 600, flex: 1 })}>Building draft</span>
          </Peek>
          <PhoneReview />
          <Sticky>
            <span style={t(14, { color: C.ink2, textAlign: 'center', ...num })}>{COST}</span>
            <span data-pin={4} style={{ display: 'flex' }}>
              <Primary wide>Generate</Primary>
            </span>
            <span style={t(14, { color: C.ink2, textAlign: 'center' })}>Preview building</span>
          </Sticky>
        </Phone>

        {/* 3 · Review, draft failed: the same layout, the caption carries the difference */}
        <Phone label="Draft failed">
          <PhoneTop step="Step 5 of 5" cur={5} />
          <Peek>
            <PhoneThumb pic="emma" pos="center 25%" gray badge={<TriangleAlert size={14} color={C.ink} />} />
            <span style={col(2, { flex: 1, minWidth: 0 })}>
              <span style={t(14, { fontWeight: 600 })}>Preview didn’t load</span>
              <span style={{ ...row(4, { alignItems: 'center' }), ...t(14, { fontWeight: 600 }) }}>
                <RefreshCw size={14} />
                Try again
              </span>
            </span>
          </Peek>
          <PhoneReview />
          <Sticky>
            <span style={t(14, { color: C.ink2, textAlign: 'center', ...num })}>{COST}</span>
            <span style={{ display: 'flex' }}>
              <Quiet wide>Generate</Quiet>
            </span>
            <span data-pin={5} style={{ ...row(6, { alignItems: 'center', justifyContent: 'center' }), ...t(14, { color: C.warn }) }}>
              <TriangleAlert size={14} color={C.warn} />
              Preview didn’t load
            </span>
          </Sticky>
        </Phone>

        {/* 4 · Rendering */}
        <Phone label="Rendering">
          <PhoneTop step={PROJECT} cur={5} />
          <div style={{ ...col(14), flex: 1, padding: 16, overflow: 'hidden' }}>
            <span style={row(8, { alignItems: 'baseline', justifyContent: 'space-between' })}>
              <span style={t(22, { fontWeight: 700 })}>Rendering</span>
              <span style={t(22, { fontWeight: 700, ...num })}>58%</span>
            </span>
            <div
              style={{
                ...col(0, { justifyContent: 'flex-end' }),
                alignSelf: 'center',
                width: 90,
                height: 160,
                padding: 8,
                borderRadius: 12,
                backgroundImage: `linear-gradient(rgba(14,12,30,0.45), rgba(14,12,30,0.45)), url(${src('product')})`,
                backgroundSize: `100% 100%, ${MACRO.zoom * 100}% auto`,
                backgroundPosition: `center, ${MACRO.pos}`,
              }}
            >
              <span style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.4)', display: 'flex' }}>
                <span style={{ width: '58%', borderRadius: 2, background: '#ffffff' }} />
              </span>
            </div>
            <div style={col(2)}>
              <RenderStage label="Voice" st="done" meta="Done" />
              <RenderStage label="Lip-sync" st="done" meta="Done" />
              <RenderStage label="Scenes" st="now" meta="In progress" />
              <RenderStage label="Final video" st="wait" meta="Next" />
            </div>
          </div>
          <Sticky>
            <span data-pin={6} style={{ display: 'flex' }}>
              <Quiet wide>Cancel (no charge)</Quiet>
            </span>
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

export const T3_DESIGN: FinalDesign = {
  kit: '',
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'sequence', text: 'One path from product to export: a pill stepper shows where you are, the open step leads with one primary, and Export waits until the end.' },
    { op: 'infer', text: 'AI decisions explain themselves where they’re made (what the photo told us, why Emma), so the user can see what was chosen, why, and how to override it.' },
    { op: 'differentiate', text: 'The user’s own video, a large photographic 9:16 still on its own tinted pane, stands out as the thing being made.' },
    { op: 'group', text: 'Everything that sets the output (format, cost, tone) sits together beside the preview and again beside Generate.' },
  ],
  screens: [
    {
      id: 'script',
      name: 'Script, after a Rewrite (step 2 of 5)',
      short: 'Script',
      C: ScriptScreen,
      before: Before,
      changes: {
        added: [
          'v3: an app frame. A 72 px icon rail and a top bar with the breadcrumb, a pill stepper (Product · Script · Tone · Presenter · Review) and Save draft.',
          'v3: a tinted AI note, “From your photo: skincare, minimal, premium. We drafted lines 1 and 3 for you.”',
          'v3: a summary card beside the preview: Format 9:16 vertical, To generate 15 credits.',
        ],
        changed: [
          'v3: the espresso stage and bone column became a white working column (520 px) and a pale lavender preview pane. One saturated colour, Ultramarine #3B36E6, on the primary, the current step and selected states.',
          'v3: Instrument Serif and 12–14 px text became Inter at 28 px headings, 16 px lines, 14 px helpers and 12 px only for meta.',
          'v3: each script line is its own card; the focused one gets an Ultramarine border and a soft ring, with Undo and its versions in its header.',
          'v3: the preview is a photographic 9:16 still of the product (1600 × 2400 source) with the hook as a caption.',
          'v3: no asterisks, footnotes or q-numbers on screen; figures read as plain values (15 credits).',
          'v3 revision (critic round): a section-title level (card titles 16 px semibold, group titles 18 px), 64 × 114 scene thumbnails, an end card (the product shot with a dark foot and a “Shop” pill), captions broken into two balanced lines, and a footer pinned to the foot of the column so the primary sits at the same place (top at 700 px) on steps 1–5.',
          'v3 round 4, story continuity: one script and one set of shots runs through every screen. Hook = “Emma to camera” (the suggested presenter is already in the draft from step 2), Benefit = “Bottle close-up”, CTA = “End card”. Screens 2 → 6 carry the redrafted lines and the user’s benefit; screen 4 is the branch where the benefit was skipped on screen 1. Emma is “warm, natural” everywhere. Links and states in the column are ink; indigo is kept for the primary, selected states and icons.',
          'v3 round 5: Emma uses the warm golden-hour emma.jpg everywhere. Left-column cards pad 20 px with 16 px gaps and 18 px titles; the “From your photo” note moved to the right column as an AI Insight card, which leaves 80+ px above the footer. Fewer “ · ” separators in the copy.',
          'v3 round 6, states that must be true: one cost phrase everywhere (“15 credits · 105 left after”, helper “Charged when it finishes”; label “To generate” before the render, “Cost” during it, “15 credits used · 105 left” after). The rendering frame shows the finished Hook (Emma, sharp) under its status panel, a built-but-waiting scene is a muted clock tile (the pencil only marks an empty line), the empty-scene transport shows play, dimmed. Pane titles sit on the h1’s line. The six portraits share a light warm wash so they read as one cast.',
          'v3 round 7, content contradictions fixed: the Benefit scene is a tight close-up of the same amber dropper (product.jpg, 3× macro); the blue-bottle hand photo is gone. Screen 4 shows the Hook frame dimmed behind the empty-line pill; screen 5 the sharp Hook under the render panel. Playing shows pause; Mei reads the redrafted hook; summaries are label–value rows; “2 of 3” appears once on screen 5; “Draft preview · no credits” replaces “Free draft”; the captions toggle is gone (they are burned in); the top bar drops “Saved” beside Save draft.',
          'v3 round 3: the pane is locked on every screen. Two top-aligned columns, each headed by an 18 px label at the same y (“Preview · Free draft”, “Scenes”), replace the centred title and subline; sublines are plain states only.',
        ],
        kept: ['Three lines (hook, benefit, call to action), each editable in place.', 'Shorter / More casual / Rewrite on the focused line, with “Undo rewrite” and ‹ 2/2 › as one history.', 'The benefit left for the user: “We won’t guess product claims.”', '“Redraft AI lines” and “Continue to tone” with the note that one line is left.'],
      },
      pins: [
        { n: 1, tech: 'scale-contrast', what: 'A light 520 px working column and a tinted preview pane holding a 288 × 512 photographic frame with a soft shadow.', why: 'Answers the owner’s v2 rating: the espresso stage made every screen murky. Light surfaces and one tinted pane follow his references (Banani B-Roll, AI Creation Wizard) while the preview stays the largest object on the screen.', against: 'The frame is smaller than v2’s 336 px. It holds a real photo at full sharpness, and the scenes and summary sit beside it.' },
        { n: 2, tech: 'instant-feedback', what: '“Undo rewrite” with ‹ 2/2 › in the header of the focused hook card.', why: 'Kept from v2 (rv1-elena-2, rv1-arthur-4): Undo names the action it reverses and only appears after one. v3 moves it to the card header so the three actions get their own row.', against: 'Two controls for one history. They sit together, divided by a hairline.' },
        { n: 3, tech: 'empty-guidance', what: 'The benefit card is dashed with a “Needs your words” tag, “Your key benefit” and “We won’t guess product claims.”', why: 'Kept: both reviewers listed it under what works. The amber tag is the only warm colour in the column, so the gap is easy to find.', against: 'A blank card slows people who want a one-click ad. They can continue now; Review won’t generate until it’s written.' },
        { n: 4, tech: 'one-primary', what: '“Continue to tone”, 48 px, the only filled button, with “1 line left to write” beneath.', why: 'Kept from v2 (rv1-elena-1). The note is now 14 px grey, not a 12 px footnote.', against: 'People may ignore a quiet note. The paid step stops them.' },
        { n: 5, tech: 'signifier', what: '“Redraft AI lines” as an outlined button in the pinned footer.', why: 'Kept from v2 (rv1-elena-3). Screen 2 shows it keeping the user’s line, so the helper beneath it was dropped.', against: 'Some users want everything redrafted. They can clear their line first.' },
        { n: 6, tech: 'step-indicator', what: 'A pill stepper in the top bar: Product done (green check), Script current (white pill, Ultramarine number), three upcoming.', why: 'v3 replaces v2’s tick bar and stacked done rows with one cue that names every step, the pattern in Banani’s Guided Creation Flow. The column holds only the open step.', against: 'Done steps no longer show their summary in the column. A done pill reopens its step, and Review lists every choice.' },
        { n: 7, tech: 'proximity', what: 'An AI Insight card under the scenes: “From your photo: amber glass dropper, warm natural light. We drafted lines 1 and 3 for you.”', why: 'Infer intent: the AI says what it read and what it wrote, in the AI Insight position of the owner’s reference, beside the scenes it shaped.', against: 'It is no longer right above the lines being edited. The Hook card’s Undo and the Redraft button carry the AI’s edits in the column.' },
        { n: 8, tech: 'similarity', what: 'Three scene rows beside the frame: a 9:16 thumb, the beat and its timing, and what the scene shows (Emma to camera, bottle close-up, end card), the same descriptors on every screen.', why: 'Kept from v2 (Google Vids storyboard ref, rv1-arthur-3): each beat has its own framing. White cards on the tint, the current one ringed.', against: 'The line text isn’t repeated in the rows. It is in the column and in the frame caption.' },
        { n: 9, tech: 'aesthetic-trust', what: 'The draft frame: scene 1, Emma’s still full-bleed, a soft scrim at top and foot, the hook as a two-line caption, a scrubber.', why: 'Answers the owner’s note on cramped crops and rv1-arthur-6: an 800 × 1200 portrait holds the frame. Emma is the suggested presenter, so the draft uses her until step 4 changes it. It is a still with a caption, labelled Draft, not a fake video.', against: 'Showing a presenter before step 4 could feel presumptuous. The suggestion is named on screen 3 with its reason and can be changed there.' },
      ],
    },
    {
      id: 'redraft',
      name: 'Script after “Redraft AI lines”',
      short: 'Redraft',
      C: RedraftScreen,
      changes: {
        added: ['v3: the Undo bar is a soft green card with a white “Undo redraft” button.', 'v3: “Redrafted” tags with a sparkle on the AI lines, “Your line, kept” on the user’s line.'],
        changed: ['v3: the sample benefit line has no “Sample*” tag on screen; it reads as the user’s line. That it is a stand-in is noted here, not in the UI.', 'v3: the preview plays scene 2, a hand holding a serum bottle, captioned with the user’s line.'],
        kept: ['The state after Redraft: which lines changed, that the user’s was kept, and one named Undo.'],
      },
      pins: [
        { n: 1, tech: 'instant-feedback', what: 'A green card above the lines: “Redrafted 2 lines · Your benefit line was kept.” and a white “Undo redraft” button.', why: 'Kept from v2 (rv1-elena-3, rv1-arthur-4): the most destructive AI action lands with a named Undo. It stays until the next edit.', against: 'A card that stays can be ignored. After the next edit each line has its own Undo.' },
        { n: 2, tech: 'visual-association', what: 'Ultramarine “Redrafted” tags on lines 1 and 3, a grey “Your line, kept” tag on line 2.', why: 'Shows line by line what the redraft touched (rv1-elena-3). AI lines share the AI tint of the note and the Rewrite sparkle.', against: 'Three tags add text. They go when the card does.' },
        { n: 3, tech: 'empty-guidance', what: 'The benefit filled in plain ink: “Hydrates for 24 hours.”', why: 'Kept from v2 (rv1-elena-1, rv1-arthur-1): a filled line looks filled. The line stands in for whatever the user types; it is not a claim we make. v3 drops the on-screen Sample* tag the owner flagged as process noise.', against: 'Without the tag a reviewer could read it as an AI line. “Your line, kept” says whose it is.' },
        { n: 4, tech: 'similarity', what: 'Scenes: 1 Emma to camera, 2 bottle close-up (your line, playing), 3 end card. The AI lines are tagged Redrafted in the column.', why: 'Three framings, one per beat (rv1-arthur-3), now with real photography for each.', against: 'The benefit photo shows a different bottle. A real render would use the client’s product.' },
        { n: 5, tech: 'one-primary', what: '“Continue to tone” with no warning beneath, now that every line has words.', why: 'The other side of screen 1’s note: when nothing is missing, there is nothing to say.', against: 'None.' },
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
          'v3 round 5: six 3:4 portrait cards (136 × 176) in a 3 × 2 grid, about 12% headroom above each head, the play button and Suggested / Playing chip on the photo foot, name, accent and delivery below. Leo and Rosa join from the spare portraits.',
          'v3: a “Playing Mei” card with “Use Mei instead”, and a “Why Emma” AI note beside the preview.',
          'v3: the voice preview is Mei’s still full-frame with a “Voice sample” chip, a waveform and the hook as a caption.',
        ],
        changed: [
          'v3: v2’s radio rows with 48 px thumbnails became photo cards. Selected = 2 px Ultramarine border, a check and a “Suggested” tag (no fill, so the signals don’t pile up).',
          'v3: the reason for the suggestion moved into one “Why Emma” note, the AI Insight position in the owner’s reference, without the unsourced 40% claim.',
          'v3: the presenter count is a plain “Browse all 240”.',
        ],
        kept: ['A short list (six, up from four) with one suggested and pre-selected.', 'Play previews and never selects; “Continue with Emma” names who goes forward.'],
      },
      pins: [
        { n: 1, tech: 'proximity', what: 'A white card beside the preview, titled “Why Emma” in ink with an indigo sparkle: “Her warm, natural look matches your product photo, and her calm pace suits Luxury Cinematic.”', why: 'Acceptance: every AI recommendation shows a reason. One note replaces four reason lines, so the cards stay clean. Both reasons can be checked (the photo, the tone picked in step 3).', against: 'The reason is not on Emma’s card. The card’s “Suggested” tag carries the same sparkle, which ties them.' },
        { n: 2, tech: 'signifier', what: 'Mei’s play button is indigo-tinted with an indigo pause, and her photo carries “Playing”. Her card is not selected.', why: 'Kept from v2 (rv1-elena-10): playing and choosing are separate controls with separate states.', against: 'Two states on one card. Only the selected one uses the primary colour.' },
        { n: 3, tech: 'progressive-disclosure', what: '“Browse all 240” as an outlined button beside the primary.', why: 'Kept from v1/v2: the full library opens in a drawer with the tone filter set.', against: 'Big libraries cause choice overload. The shortlist comes first.' },
        { n: 4, tech: 'smart-default', what: 'Emma’s card: 2 px Ultramarine border, a check and “Suggested”. The primary reads “Continue with Emma”.', why: 'Kept from v2: the suggestion is pre-selected, named and given a reason; previewing someone else doesn’t move it.', against: 'Someone may play Mei, like her and press Continue. The button names Emma.' },
        { n: 5, tech: 'instant-feedback', what: 'The frame label “Voice preview · Playing Mei”, and under “Presenter” a card “Now playing · Mei · the hook · 0:02” with “Use Mei instead”, while Emma’s card stays checked.', why: 'Kept from v2 (rv1-elena-10): who is heard, who is chosen, one way to switch. Outlined, so the primary stays single.', against: 'Two ways to pick Mei (her card, Use Mei). Both do the same thing.' },
        { n: 6, tech: 'aesthetic-trust', what: 'The frame: Mei’s still full-bleed, a “Voice sample” chip, and a waveform inside the caption panel above the two-line hook, playing at 0:02.', why: 'Answers rv1-arthur-6 and the owner’s note on imagery: an 800 px portrait holds the full frame. The chip and waveform say it is a voice over a still, not lip-synced video.', against: 'A still can still be read as video. The chip names it, and Review’s subline says lip-sync comes later.' },
        { n: 7, tech: 'common-region', what: 'A summary card: Tone Luxury Cinematic, To generate 15 credits.', why: 'Group intent: what sets the output stays beside the preview on every step.', against: 'It repeats on several screens. It is two rows.' },
      ],
    },
    {
      id: 'review',
      name: 'Review & generate, branch: the benefit line was skipped on screen 1 (step 5 of 5)',
      short: 'Review',
      C: ReviewScreen,
      changes: {
        added: ['v3: a choices card (Product, Tone, Presenter) with thumbnails and Edit.', 'v3 round 4: a “Generation cost · 15 credits · balance 120 → 105” row sits directly above the disabled button, closing the gap under the script card. Thumbnails are all 44 px squares: the product, the product graded warm (the Luxury Cinematic look), Emma head-and-shoulders. Blocks sit 28 px apart.'],
        changed: ['v3: the empty line is a focused input with a caret, numbered in amber, and the card header carries “1 line empty”.', 'v3: the disabled primary reads “Add your benefit line to generate”, full width.', 'v3: the draft status is “Draft · 2 of 3 scenes” in the summary card beside the scenes, neutral grey, since scene 2 is silent.'],
        kept: ['Generate is gated on a complete script as well as the draft.', '“Charged when the render finishes. Cancel free until then.” beneath the button.', 'One container per kind of choice, each with Edit (subline now “Check everything before you generate.”).', 'The draft plays scene 2 as an empty dashed caption.'],
      },
      pins: [
        { n: 1, tech: 'status-colour', what: 'An amber “1 line empty” tag with an alert icon in the script card header.', why: 'Kept from v2 (rv1-arthur-1, rv1-elena-1): icon plus words, never colour alone.', against: 'The draft status sits on the preview side, “Draft · 2 of 3 scenes”, in neutral ink rather than a green check, so it doesn’t contradict the empty line.' },
        { n: 2, tech: 'one-primary', what: 'Disabled full-width “Add your benefit line to generate” in #565B6B on #ECEDF2.', why: 'Kept from v2 (the shared blocker rv1-elena-1, rv1-arthur-1): Generate can’t be ready while a line is empty. The label says what to do, in readable text (rv1-elena-5).', against: 'It blocks people who meant to skip the line. Deleting the line in Script removes the scene and opens the gate.' },
        { n: 3, tech: 'proximity', what: '“To generate · 15 credits · 105 left after” directly above the button, and “Charged when it finishes” under it.', why: 'Kept: both reviewers listed the cost beside Generate under what works. v3 drops the asterisks; figures are realistic values until pricing is confirmed (handover).', against: 'Figures may change with pricing. The layout doesn’t.' },
        { n: 4, tech: 'empty-guidance', what: 'Line 2 is a focused input with a caret, “Type your key benefit”, numbered in amber.', why: 'Kept from v2 (rv1-arthur-1): fix it here in one step; typing updates Script and the draft.', against: 'Editing in two places could disagree. It is the same line.' },
        { n: 5, tech: 'peak-end', what: 'The draft frame holds the Hook frame, dimmed, behind the dashed “Benefit line is empty” pill at 0:06 with the transport dimmed (play, not pause), since scene 2 has nothing to play; it agrees with the empty scene card; the scene 2 thumbnail is an empty dashed slot. This screen is the branch where the benefit was skipped on screen 1, so it carries screen 1’s hook.', why: 'Kept from v2: the gap is visible as a gap. The “Draft” chip keeps it honest; that lip-sync only comes in the final render is a caveat kept here, off screen.', against: 'A gap in a preview looks broken. The label says what it is and the fix is beside it.' },
        { n: 6, tech: 'reading-path', what: 'A choices card: Product, Tone, Presenter, each with a thumbnail, its value and Edit.', why: 'Replaces v2’s folded rows: with the stepper carrying progress, Review is where every choice is listed once.', against: 'Edit jumps away. Each Edit returns here.' },
      ],
    },
    {
      id: 'rendering',
      name: 'Rendering, after Generate',
      short: 'Rendering',
      C: RenderingScreen,
      changes: {
        added: ['v3: a large 58% with an 8 px bar, and four stage rows (Voice, Lip-sync, Scenes 2 of 3, Final video) with icons.', 'v3: a frosted panel on the dimmed frame, “Rendering scene 2 of 3”.'],
        changed: ['v3 round 5: the credit note is the first row of “What happens next” (15 credits, charged when it finishes), and the Format / To generate summary is back under the scenes.', 'v3 round 3: Review stays the active step until the render finishes; the top bar reads “Rendering 58%” with a spinner. A short “What happens next” (saves to Projects, export or share) fills the column.'],
        kept: ['No filled primary while rendering.', '“Cancel (no charge)” as a text link and “Go to Projects”.', 'Scenes filling in: Rendered, Rendering now, Waiting.'],
      },
      pins: [
        { n: 1, tech: 'step-indicator', what: '58% at 32 px, an Ultramarine bar, and four stage rows: Voice and Lip-sync done, Scenes 2 of 3 in progress, Final video next.', why: 'Kept from v2 (rv1-elena-4), at a size that reads at a glance.', against: 'The stages are an engineering guess; labels change if the pipeline does.' },
        { n: 2, tech: 'signifier', what: '“Cancel (no charge)”, an underlined text link bottom left.', why: 'Kept from v2 (rv1-elena-4): the promise on Review is drawn. Quiet so it isn’t hit by mistake.', against: 'Cancelling late wastes compute. That is a pricing decision (handover).' },
        { n: 3, tech: 'motion-signal', what: 'The frame shows the last finished frame, the Hook (Emma, sharp), and on top a frosted white panel, “Rendering scene 2 of 3”, with a bar.', why: 'Kept from v2 (rv1-elena-4); the frosted panel follows the owner’s Guided Creation Flow reference.', against: 'Respect reduced motion: the bar steps forward and the spinner holds still.' },
        { n: 4, tech: 'proximity', what: '“What happens next”: 15 credits, charged when it finishes; it saves to Projects on its own; export MP4 or share a link.', why: 'Keeps the cost honesty both reviewers praised: nothing is charged yet, said where the money is shown.', against: 'Depends on the pricing decision.' },
        { n: 5, tech: 'one-primary', what: 'No filled button. “Cancel (no charge)” (text) and “Go to Projects” (outlined).', why: 'Kept from v2: there is no next decision while rendering, and leaving is fine.', against: 'A screen with no primary can feel stuck. The bar moves, and the subline says you can leave.' },
      ],
    },
    {
      id: 'result',
      name: 'Result',
      short: 'Result',
      C: ResultScreen,
      changes: {
        added: ['v3: a green check and “Your video is ready” at 32 px.', 'v3: two option cards, “2 variants” and “Edit a copy”, each with an icon, a line and its cost.', 'v3: a summary card under the scenes: Resolution, Captions.'],
        changed: ['v3: the top bar swaps the stepper for a green “Saved to Projects” pill and “Back to edit”.', 'v3 round 3: Export MP4 leads, full width directly under the title line, with “15 credits used · 105 left” beneath it and Copy share link / Captions as a secondary row.'],
        kept: ['Export MP4 as the one primary, only here.', 'Copy share link and Captions (.srt) as secondaries.', 'Scenes, select one to jump there.'],
      },
      pins: [
        { n: 1, tech: 'peak-end', what: 'A 52 px green check over “Your video is ready” (32 px) and “Luxe Serum launch · 9:16 · 12 seconds”.', why: 'Kept from v2 (rv1-arthur-7): the result is an arrival, with air above it.', against: 'A big headline can turn into a slogan. This one states what happened.' },
        { n: 2, tech: 'one-primary', what: '“Export MP4”, full width, directly under “Luxe Serum launch · 9:16 · 12 seconds”, the only filled button.', why: 'Kept: Export appears only on the result (condition 5).', against: 'Some want to share first. Copy share link is right beneath.' },
        { n: 3, tech: 'familiar-convention', what: 'In the top bar: a green “Saved to Projects” pill where the stepper was, and “‹ Back to edit” on the right.', why: 'Kept from v2 (rv1-elena-9, rv1-arthur-7): the user is out of the wizard.', against: 'Back to edit could suggest editing this render in place. It opens a copy.' },
        { n: 4, tech: 'progressive-disclosure', what: '“Try another version”: two equal cards with 96 px portrait thumbnails: “2 variants” (Mei and Kwame, 30 credits) and “Edit a copy” (one larger Emma frame with an edit badge; keeps this one, 15 credits). The player’s caption, volume and fullscreen icons sit in a top-right pill so the scrubber runs full width.', why: 'Kept from v2 (rv1-elena-8), as goal cards like the owner’s Guided Creation Flow reference. The subline says the cost shows again before anything renders.', against: 'Paid follow-ups under Export could read as upsell. They sit below a divider and show their price.' },
        { n: 5, tech: 'first-last', what: '“15 credits used · 105 left” as meta directly under Export.', why: 'Kept from v2 (rv1-arthur-7): the receipt is a footnote to the result.', against: 'None.' },
        { n: 6, tech: 'common-region', what: 'Resolution 1080 × 1920 and Captions Burned in, under the scenes.', why: 'Group intent: the output’s properties next to the output.', against: 'Burned-in captions is an assumption about the default export.' },
      ],
    },
    {
      id: 'narrow',
      name: 'Narrow width: script, draft building, draft failed, rendering',
      short: 'Mobile',
      C: MobileScreen,
      changes: {
        added: ['v3: a five-segment Ultramarine progress bar under “‹ Step n of 5” on each phone.', 'v3: a rendering phone (58%, “Cancel · no charge”) in place of the ready phone.'],
        changed: ['v3: the peek is a pale lavender strip with a small 9:16 thumb, instead of a dark band.', 'v3 round 7: the building and failed phones share one Review layout (script lines, Tone, Presenter) and one “Generate” button; the caption under it carries the difference (“Preview building” / “Preview didn’t load”).'],
        kept: ['Script with Undo rewrite, draft building, draft failed.', 'Peek, open step, sticky primary, in that order (condition 1).'],
      },
      pins: [
        { n: 1, tech: 'peek', what: 'A lavender strip under the progress bar: a 9:16 product thumb, “Free draft” and a play icon.', why: 'Kept from v2 (rv1-arthur-10): the preview stays in reach without taking the screen.', against: 'The thumbnail says little at 40 px. Tapping opens it full screen.' },
        { n: 2, tech: 'instant-feedback', what: '“‹ Step 2 of 5”, tappable; on the focused hook, “Undo rewrite” under the actions.', why: 'Kept from v2 (rv1-elena-7).', against: 'Only two line actions fit on a phone; More casual sits behind Rewrite.' },
        { n: 3, tech: 'motion-signal', what: '“Building draft” with three mini tiles: Emma, a striped tile with a spinner, an empty outline.', why: 'Kept from v2 (rv1-arthur-8).', against: 'Respect reduced motion: stripes and spinner are still.' },
        { n: 4, tech: 'signifier', what: 'A solid “Generate” with “Preview building” beneath, under “15 credits · 105 left after”.', why: 'Round 7: neither draft state blocks Generate, and both phones use the same layout so only the caption changes.', against: 'Some will pay before seeing the draft. The helper says the preview is still coming, and the charge waits for the finished render.' },
        { n: 5, tech: 'status-colour', what: 'Phone 3: “Preview didn’t load · Try again” in the peek, the same Review body as phone 2, “Generate” enabled and an amber “Preview didn’t load” caption with a warning icon.', why: 'Kept from v2 (rv1-elena-6, rv1-arthur-9): the fallback is drawn. Its Generate is outlined only because the craft gate allows two filled primaries across the four phones.', against: 'Some will pay without seeing a draft. The charge still waits for the finished render.' },
        { n: 6, tech: 'one-primary', what: 'Phone 4, rendering: 58%, “You can leave. It saves to Projects.”, and an outlined “Cancel · no charge”, no filled primary.', why: 'Mirrors desktop screen 5 on a phone. Kept to two filled primaries across the four phones.', against: 'The ready phone from v2 is not drawn; it is phone 3 with the draft loaded and “Generate · 15 credits”.' },
      ],
    },
  ],
  handover: {
    served: [
      'v3 premium pass, answering the owner’s 10/100 on v2: light surfaces, one saturated primary (Ultramarine #3B36E6), Inter at 28–32 / 20 / 16 / 14 / 12, 24–40 px padding, 12 px card radii, soft 1 px borders, one soft shadow on the preview.',
      'Real photography: Unsplash portraits and product shots in public/studio/test3 (CREDITS.md), all shown below source size. The 9:16 preview is a photographic still with a caption, labelled Draft or Voice sample.',
      'Process noise removed from the UI: no q-numbers, no asterisks, no “placeholder until the PM confirms”, no reviewer-facing copy. Figures read as plain values (15 credits, balance 120).',
      'Visual critic round 1 (7.0/10) answered: section-title level, pinned primary, larger thumbnails and review rows, a real end card, balanced captions, “Why Emma” as a white card, waveform inside the caption, consistent 9:16 chip, no check while saving, breadcrumb aligned to the column.',
      'Craft gate: all seven screens pass craftScreens 8/8 (words, meta share, minimum size, heading, contrast, one primary, no process noise, no tight boxes).',
      'App frame drawn: a 72 px icon rail and a top bar with breadcrumb, pill stepper and Save draft (v2 omitted the app chrome).',
      'Kept from round 1 and 2 reviews: Generate gated on a complete script and the draft; named Undo for rewrite and redraft; preview separate from selection; the cost beside Generate; the benefit line never invented; the rendering, result, failed-draft and phone states.',
      'Infer: “From your photo…” and “Why Emma…” notes say what the AI read and why it chose, where the choice is made.',
    ],
    open: [
      'Imagery is unbranded licensed stock standing in for the client’s assets: product.jpg (an amber dropper bottle) is “Luxe Serum” everywhere it appears. Replace it with the client’s own product shots before launch.',
      'Pricing open (q5): every credit figure (15, 30, balance 120 → 105), “charged when it finishes” and “Cancel · no charge” are realistic stand-ins until pricing is confirmed. They are shown plainly on screen by design; the caveat lives here.',
      'The benefit line “Hydrates for 24 hours.” on screens 2 and 6 stands in for what the user types. It is not a product claim we make.',
      'Names, accents and delivery for Emma, Mei, Kwame, Ada, Leo and Rosa, and the 240 library count, are stand-ins.',
      'Done steps no longer fold into the column; the stepper and the Review choices card carry them. Test whether users miss the per-step summary while editing.',
      'Not drawn: the Tone step open, the Browse-all drawer, low balance, Pro presenter, render failed, and the ready state of Review (screen 4 with the line written and “Generate · 15 credits” enabled).',
      'q1 assumed (AI drafts hook and CTA, the user writes the benefit). q3 open: format shows 9:16 vertical without a Change control in v3; add it to the summary card if q3 lands on “changeable”.',
    ],
  },
  components: [
    { component: 'stepper', verdict: 'adapt', reason: 'A pill stepper in the top bar: done with a green check, current as a white pill with an Ultramarine number, upcoming outlined. Replaced on the result by a “Saved to Projects” pill.' },
    { component: 'inline-edit', verdict: 'reuse', reason: 'Each script line edits in place, the focused card ringed in Ultramarine, including the empty line on Review.' },
    { component: 'ai-inline-edit', verdict: 'adapt', reason: 'Shorter / More casual / Rewrite chips on the focused line, each landing with an Undo that names the action, beside the line’s versions.' },
    { component: 'undo-bar', verdict: 'adapt', reason: 'Inline “Undo rewrite” on the line; a green card “Redrafted 2 lines · Undo redraft” after a Redraft.' },
    { component: 'card', verdict: 'adapt', reason: 'Presenter photo cards: selected = 2 px Ultramarine border, tint, check and Suggested tag; play is a separate preview control.' },
    { component: 'video-player', verdict: 'adapt', reason: 'The 9:16 photographic frame with draft, voice sample, playing, rendering (dimmed, frosted panel) and final states.' },
    { component: 'drawer', verdict: 'reuse', reason: '“Browse all 240” opens the full library with filters (not drawn).' },
    { component: 'ai-usage', verdict: 'adapt', reason: 'Cost and balance after, above Generate and during rendering, in plain figures.' },
    { component: 'progress', verdict: 'reuse', reason: 'The render percentage, bar and stage rows; the building mini storyboard on the phone.' },
    { component: 'success-state', verdict: 'adapt', reason: 'Green check, “Your video is ready”, Export MP4, then two option cards.' },
    { component: 'button', verdict: 'reuse', reason: 'One filled Ultramarine primary per screen (none while rendering), white outlined secondaries, a readable disabled state that states its reason.' },
    { component: 'breadcrumbs', verdict: 'reuse', reason: 'Projects › Luxe Serum launch in the top bar.' },
    { component: 'wizard-footer', verdict: 'adapt', reason: 'On phones, the sticky bottom bar with the single primary and the cost line.' },
    { component: 'tile', verdict: 'adapt', reason: 'Scene row: a 9:16 photo thumbnail for the beat, label, timing and status.' },
    { component: 'badge', verdict: 'adapt', reason: 'Small tags: Needs your words (amber), Redrafted (Ultramarine), Your line, kept (grey), Suggested.' },
  ],
};
