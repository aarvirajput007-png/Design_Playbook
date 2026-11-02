/**
 * Lumen kit screens (ai-aurora): one afternoon in an AI image/video studio — Mira iterating on
 * "isometric glass terrarium city at dusk" through generate → gallery → credits → explore. Every
 * surface is 1280×800, drawn only from the kit's tokens plus neutral alphas, flexbox + gap/padding
 * (no margins), inline styles. Credit maths reconcile across all four screens: the Studio plan's
 * 1,200 cr pool opened today at 1,052, the session spent 284 (220+16+4+16+12+16), the meter reads
 * 768 everywhere, and the next 4 cr image would leave 764.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Check, ChevronDown, Clock, Download, Heart, Lock, Play, Plus, Search, ShieldAlert, Shuffle, Sparkles, Wand2, X, Zap } from 'lucide-react';
import type { Kit } from './kits';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.1,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.45,
  ...extra,
});
const num = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.mono ?? k.fonts.body.family}', system-ui, sans-serif`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});

/* ---------- dark-studio palette derived from kit tokens (neutral alphas allowed) ---------- */

interface Pal {
  bg: string; ink: string; muted: string; faint: string;
  panel: string; panelHi: string; border: string; borderHi: string;
  accent: string; glow: string; success: string; danger: string; onPrimary: string;
  aurora: string;
}
const pal = (k: Kit): Pal => {
  const c = k.colors;
  return {
    bg: c.ink,
    ink: c.bg,
    muted: `color-mix(in srgb, ${c.bg} 56%, transparent)`,
    faint: `color-mix(in srgb, ${c.bg} 34%, transparent)`,
    panel: 'rgba(255,255,255,0.045)',
    panelHi: 'rgba(255,255,255,0.09)',
    border: 'rgba(255,255,255,0.09)',
    borderHi: 'rgba(255,255,255,0.2)',
    accent: c.accent,
    glow: c.glow,
    success: c.success,
    danger: c.danger,
    onPrimary: c.onPrimary,
    aurora: `linear-gradient(130deg, ${c.accent} 0%, ${c.glow} 100%)`,
  };
};

/** Gradient placeholder "artwork" backgrounds, all mixed from kit tokens. */
const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;
function art(k: Kit, i: number): string {
  const { accent, glow, success, ink } = k.colors;
  const G = [
    `radial-gradient(90% 60% at 72% 18%, ${mix(glow, 62, 'transparent')} 0%, transparent 62%), linear-gradient(168deg, ${mix(accent, 62, ink)} 0%, ${mix(accent, 18, ink)} 58%, ${ink} 100%)`,
    `radial-gradient(70% 55% at 28% 22%, ${mix(accent, 70, 'transparent')} 0%, transparent 60%), linear-gradient(195deg, ${mix(glow, 48, ink)} 0%, ${mix(accent, 30, ink)} 70%, ${ink} 100%)`,
    `radial-gradient(80% 70% at 50% 88%, ${mix(glow, 55, 'transparent')} 0%, transparent 65%), linear-gradient(145deg, ${mix(accent, 44, ink)} 0%, ${ink} 90%)`,
    `radial-gradient(65% 50% at 80% 75%, ${mix(success, 48, 'transparent')} 0%, transparent 62%), linear-gradient(160deg, ${mix(accent, 52, ink)} 0%, ${mix(glow, 22, ink)} 100%)`,
    `radial-gradient(85% 60% at 18% 80%, ${mix(glow, 58, 'transparent')} 0%, transparent 60%), linear-gradient(120deg, ${mix(accent, 34, ink)} 0%, ${mix(accent, 68, ink)} 100%)`,
    `radial-gradient(75% 55% at 60% 12%, ${mix(accent, 58, 'transparent')} 0%, transparent 58%), linear-gradient(185deg, ${mix(success, 30, ink)} 0%, ${mix(accent, 40, ink)} 100%)`,
    `radial-gradient(95% 70% at 30% 20%, ${mix(glow, 44, 'transparent')} 0%, transparent 66%), linear-gradient(150deg, ${mix(accent, 56, ink)} 10%, ${ink} 95%)`,
    `radial-gradient(60% 45% at 85% 30%, ${mix(glow, 66, 'transparent')} 0%, transparent 58%), linear-gradient(200deg, ${mix(accent, 46, ink)} 0%, ${mix(success, 18, ink)} 100%)`,
  ];
  return G[i % G.length];
}

/* ---------- small primitives ---------- */

function Panel({ k, children, style, pad = 16 }: { k: Kit; children: ReactNode; style?: CSSProperties; pad?: number }) {
  const p = pal(k);
  return (
    <div style={{ background: p.panel, border: `1px solid ${p.border}`, borderRadius: k.radius.md, padding: pad, backdropFilter: 'blur(14px)', ...style }}>
      {children}
    </div>
  );
}

function Label({ k, children }: { k: Kit; children: ReactNode }) {
  return <span style={body(k, 10.5, { color: pal(k).faint, fontWeight: 700, letterSpacing: '0.1em' })}>{children}</span>;
}

function Chip({ k, children, on, goto, style }: { k: Kit; children: ReactNode; on?: boolean; goto?: string; style?: CSSProperties }) {
  const p = pal(k);
  return (
    <span
      data-goto={goto}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 11px', borderRadius: 999, whiteSpace: 'nowrap', background: on ? p.panelHi : 'transparent', border: `1px solid ${on ? p.borderHi : p.border}`, ...body(k, 12, { color: on ? p.ink : p.muted, fontWeight: 600, lineHeight: 1 }), ...style }}
    >
      {children}
    </span>
  );
}

function AuroraBtn({ k, children, goto, size = 'md', style }: { k: Kit; children: ReactNode; goto?: string; size?: 'sm' | 'md'; style?: CSSProperties }) {
  const p = pal(k);
  return (
    <span
      data-goto={goto}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: size === 'md' ? 40 : 32, padding: `0 ${size === 'md' ? 20 : 14}px`, borderRadius: 999, background: p.aurora, whiteSpace: 'nowrap', boxShadow: `0 10px 26px -10px ${mix(k.colors.accent, 70, 'transparent')}`, ...body(k, size === 'md' ? 14 : 12.5, { color: p.onPrimary, fontWeight: 700, lineHeight: 1 }), ...style }}
    >
      {children}
    </span>
  );
}

function GhostBtn({ k, children, goto, style }: { k: Kit; children: ReactNode; goto?: string; style?: CSSProperties }) {
  const p = pal(k);
  return (
    <span data-goto={goto} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, height: 36, padding: '0 16px', borderRadius: 999, border: `1px solid ${p.borderHi}`, whiteSpace: 'nowrap', ...body(k, 13, { color: p.ink, fontWeight: 600, lineHeight: 1 }), ...style }}>
      {children}
    </span>
  );
}

/* ---------- shared chrome: Lumen studio bar ---------- */

const TABS: [string, string][] = [
  ['Generate', 'generate'],
  ['Gallery', 'gallery'],
  ['Explore', 'explore'],
];
const NAV_GOTO: Record<string, string> = { Product: 'generate', Research: 'explore', Enterprise: 'landing', Pricing: 'credits' };

function LumenBar({ k, active }: { k: Kit; active: string }) {
  const p = pal(k);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 58, padding: '0 28px', background: 'rgba(255,255,255,0.03)', borderBottom: `1px solid ${p.border}`, backdropFilter: 'blur(18px)', flexShrink: 0 }}>
      <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
        <span style={{ width: 27, height: 27, borderRadius: 9, background: p.aurora, display: 'grid', placeItems: 'center', color: p.onPrimary }}>
          <Sparkles size={15} />
        </span>
        <span style={display(k, 19, { color: p.ink, letterSpacing: '-0.03em' })}>{k.hero.brand}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 5, border: `1px solid ${p.border}`, padding: '2.5px 6px' }}>
          <span style={body(k, 9, { color: p.muted, fontWeight: 800, letterSpacing: '0.12em', lineHeight: 1 })}>STUDIO</span>
        </span>
      </span>
      <span style={{ display: 'flex', gap: 4 }}>
        {TABS.map(([t, id]) => (
          <span key={id} data-goto={id} style={{ display: 'inline-flex', alignItems: 'center', height: 32, padding: '0 14px', borderRadius: 999, background: id === active ? p.panelHi : 'transparent', border: `1px solid ${id === active ? p.borderHi : 'transparent'}` }}>
            <span style={body(k, 13, { color: id === active ? p.ink : p.muted, fontWeight: id === active ? 700 : 500, lineHeight: 1 })}>{t}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={body(k, 12, { color: p.faint, fontWeight: 500 })}>{n}</span>
        ))}
      </span>
      <span style={{ width: 1, height: 22, background: p.border }} />
      <span data-goto="credits" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 12px', borderRadius: 999, border: `1px solid ${p.border}`, background: p.panel }}>
        <Zap size={13} color={p.accent} />
        <span style={num(k, 13, { color: p.ink, fontWeight: 700 })}>768 cr</span>
      </span>
      <span data-goto="credits" style={body(k, 12.5, { color: p.accent, fontWeight: 700 })}>Upgrade</span>
      <span style={{ width: 30, height: 30, borderRadius: 15, background: p.aurora, display: 'grid', placeItems: 'center' }}>
        <span style={body(k, 11, { color: p.onPrimary, fontWeight: 800, lineHeight: 1 })}>MS</span>
      </span>
    </div>
  );
}

function Shell({ k, active, children }: { k: Kit; active: string; children: ReactNode }) {
  const p = pal(k);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: p.bg }}>
      <div style={{ position: 'absolute', left: -180, top: -240, width: 660, height: 540, borderRadius: '50%', background: k.colors.accent, filter: 'blur(130px)', opacity: 0.22 }} />
      <div style={{ position: 'absolute', right: -220, top: -200, width: 640, height: 520, borderRadius: '50%', background: k.colors.glow, filter: 'blur(140px)', opacity: 0.14 }} />
      <div style={{ position: 'absolute', left: 430, bottom: -340, width: 780, height: 480, borderRadius: '50%', background: k.colors.accent, filter: 'blur(160px)', opacity: 0.1 }} />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
        <LumenBar k={k} active={active} />
        {children}
      </div>
    </div>
  );
}

/** Static progress bar. */
function Progress({ k, pct }: { k: Kit; pct: number }) {
  const p = pal(k);
  return (
    <div style={{ position: 'relative', height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.08)', overflow: 'hidden', width: '100%' }}>
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, borderRadius: 3, background: p.aurora }} />
    </div>
  );
}

/* ---------- shared storyline data ---------- */

const PROMPT = 'isometric glass terrarium city at dusk, volumetric light';
const SEED = '418240832';

/* ======================================================================== */
/* 1 · GENERATE — prompt workspace                                          */
/* ======================================================================== */

const MODELS: [string, string, string, boolean][] = [
  ['Aurora 2.1', 'Best quality · images', '4 cr', true],
  ['Aurora 2.1 Turbo', 'Draft speed · images', '2 cr', false],
  ['Aurora Motion 1.2', 'Video · 5–10s clips', 'from 60 cr', false],
];

function GenerateScreen({ k }: { k: Kit }) {
  const p = pal(k);
  return (
    <Shell k={k} active="generate">
      <div style={{ flex: 1, display: 'flex', gap: 16, padding: '16px 28px 20px', minHeight: 0 }}>
        {/* left: parameters */}
        <Panel k={k} pad={16} style={{ width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
          <Label k={k}>MODEL</Label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {MODELS.map(([name, desc, cost, on]) => (
              <span key={name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: k.radius.sm, background: on ? p.panelHi : 'transparent', border: `1px solid ${on ? mix(k.colors.accent, 55, 'transparent') : p.border}` }}>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
                  <span style={body(k, 13, { color: p.ink, fontWeight: 700, lineHeight: 1.2 })}>{name}</span>
                  <span style={body(k, 10.5, { color: p.muted, lineHeight: 1.2 })}>{desc}</span>
                </span>
                <span style={num(k, 11, { color: on ? p.accent : p.faint, fontWeight: 700, whiteSpace: 'nowrap' })}>{cost}</span>
                {on && <Check size={14} color={p.accent} strokeWidth={3} />}
              </span>
            ))}
          </div>
          <Label k={k}>ASPECT RATIO</Label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['1:1', '4:3', '3:2', '16:9', '9:16'].map((r) => (
              <Chip key={r} k={k} on={r === '4:3'}>{r}</Chip>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Label k={k}>STEPS</Label>
              <span style={num(k, 12, { color: p.ink, fontWeight: 700 })}>32</span>
            </span>
            <Progress k={k} pct={64} />
            <span style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={body(k, 10, { color: p.faint })}>Draft · 12</span>
              <span style={body(k, 10, { color: p.faint })}>Fine · 50</span>
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Label k={k}>GUIDANCE</Label>
              <span style={num(k, 12, { color: p.ink, fontWeight: 700 })}>7.5</span>
            </span>
            <Progress k={k} pct={47} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <Label k={k}>SEED</Label>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32, padding: '0 11px', borderRadius: k.radius.sm, border: `1px solid ${p.border}`, background: p.panel }}>
              <span style={{ flex: 1, ...num(k, 12.5, { color: p.ink }) }}>{SEED}</span>
              <Lock size={12} color={p.accent} />
              <Shuffle size={12} color={p.faint} />
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <Label k={k}>OUTPUTS</Label>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {['1', '2', '4'].map((n) => (
                <Chip key={n} k={k} on={n === '1'}>{n}</Chip>
              ))}
              <span style={body(k, 10.5, { color: p.faint })}>1 image · 4 cr</span>
            </span>
          </div>
        </Panel>
        {/* center: composer + session results */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0, minHeight: 0 }}>
          <Panel k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(255,255,255,0.06)', border: `1px solid ${mix(k.colors.accent, 32, 'rgba(255,255,255,0.14)')}` }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span data-goto="gallery" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '4px 10px 4px 4px', borderRadius: 999, border: `1px solid ${p.border}`, background: p.panel }}>
                <span style={{ width: 26, height: 26, borderRadius: 999, background: art(k, 1), border: `1px solid ${p.border}` }} />
                <span style={body(k, 11.5, { color: p.ink, fontWeight: 600, lineHeight: 1 })}>Style ref · terrarium-v2-u2.png</span>
                <X size={12} color={p.faint} />
              </span>
              <Chip k={k}><Plus size={12} /> Add reference</Chip>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: p.faint }}>
                <Wand2 size={13} />
                <span style={body(k, 11.5, { color: p.faint, fontWeight: 600 })}>Enhance prompt · off</span>
              </span>
            </div>
            <span style={body(k, 17.5, { color: p.ink, lineHeight: 1.4 })}>
              {PROMPT}
              <span style={{ color: p.accent }}>▍</span>
            </span>
            <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
              <Chip k={k} on>Aurora 2.1 <ChevronDown size={12} /></Chip>
              <Chip k={k}>4:3</Chip>
              <Chip k={k}>32 steps</Chip>
              <Chip k={k}><Lock size={11} /> seed {SEED}</Chip>
              <span style={{ flex: 1 }} />
              <span data-goto="credits" style={num(k, 11.5, { color: p.muted, whiteSpace: 'nowrap' })}>→ 764 cr left</span>
              <AuroraBtn k={k} goto="generate"><Sparkles size={15} /> Generate · 4 cr</AuroraBtn>
            </div>
          </Panel>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <Label k={k}>THIS SESSION · TERRARIUM CITY</Label>
            <span style={body(k, 11, { color: p.faint })}>6 jobs · 284 cr spent today</span>
            <span style={{ flex: 1 }} />
            <span data-goto="gallery" style={body(k, 12, { color: p.accent, fontWeight: 700 })}>Open in Gallery →</span>
          </div>
          <div data-goto="gallery" style={{ display: 'flex', gap: 10 }}>
            {[2, 3, 4, 5].map((a, i) => (
              <div key={a} style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRadius: k.radius.sm, overflow: 'hidden', border: `1px solid ${p.border}` }}>
                <div style={{ height: 118, background: art(k, a), position: 'relative' }}>
                  {i === 1 && (
                    <span style={{ position: 'absolute', top: 7, left: 7, display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: 'rgba(0,0,0,0.45)', padding: '2px 6px' }}>
                      <span style={body(k, 9, { color: p.ink, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1.3 })}>UPSCALED 4×</span>
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 9px', background: p.panel }}>
                  <span style={body(k, 10.5, { color: p.muted, lineHeight: 1, whiteSpace: 'nowrap' })}>v2·{i + 1}</span>
                  <span style={{ flex: 1 }} />
                  <Chip k={k} style={{ height: 20, padding: '0 8px', fontSize: 10 }}>Vary</Chip>
                  <Chip k={k} style={{ height: 20, padding: '0 8px', fontSize: 10 }}>Upscale</Chip>
                </div>
              </div>
            ))}
          </div>
          <div data-goto="gallery" style={{ display: 'flex', gap: 12, alignItems: 'center', borderRadius: k.radius.sm, border: `1px solid ${p.border}`, background: p.panel, padding: 10, flex: 1, minHeight: 0 }}>
            <div style={{ width: 190, alignSelf: 'stretch', borderRadius: k.radius.sm - 4, background: art(k, 6), position: 'relative', flexShrink: 0 }}>
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <span style={{ width: 34, height: 34, borderRadius: 17, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', color: p.ink }}>
                  <Play size={15} />
                </span>
              </span>
              <span style={{ position: 'absolute', right: 7, bottom: 6, ...num(k, 10, { color: p.ink, fontWeight: 700 }) }}>0:10</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
              <span style={body(k, 13.5, { color: p.ink, fontWeight: 700 })}>terrarium city flythrough</span>
              <span style={body(k, 11.5, { color: p.muted })}>Aurora Motion 1.2 · 10s · 1080p · 24fps · from v1 frame 1</span>
              <span style={{ display: 'flex', gap: 6, paddingTop: 2 }}>
                <Chip k={k} style={{ height: 22, padding: '0 9px', fontSize: 10.5 }}>Extend +5s · 110 cr</Chip>
                <Chip k={k} style={{ height: 22, padding: '0 9px', fontSize: 10.5 }}><Download size={11} /> 1080p</Chip>
              </span>
            </div>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
              <span style={num(k, 12, { color: p.ink, fontWeight: 700 })}>220 cr</span>
              <span style={body(k, 10.5, { color: p.faint })}>11:47 · done in 4m 12s</span>
            </span>
          </div>
        </div>
        {/* right: queue rail */}
        <Panel k={k} pad={14} style={{ width: 288, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Label k={k}>QUEUE</Label>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'inline-flex', padding: 2, borderRadius: 999, border: `1px solid ${p.border}`, gap: 2 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 10px', borderRadius: 999, background: p.panelHi, ...body(k, 10.5, { color: p.ink, fontWeight: 700, lineHeight: 1 }) }}>Fast</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 10px', borderRadius: 999, ...body(k, 10.5, { color: p.faint, fontWeight: 600, lineHeight: 1 }) }}>Relax</span>
            </span>
          </div>
          {/* rendering job */}
          <div data-goto="gallery" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 11, borderRadius: k.radius.sm, border: `1px solid ${mix(k.colors.accent, 45, 'transparent')}`, background: p.panelHi }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ width: 40, height: 40, borderRadius: 8, background: art(k, 0), border: `1px solid ${p.border}`, flexShrink: 0 }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
                <span style={body(k, 12.5, { color: p.ink, fontWeight: 700, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>terrarium city · v3</span>
                <span style={body(k, 10.5, { color: p.muted, lineHeight: 1.25 })}>4 images · 16 cr · Aurora 2.1</span>
              </span>
              <X size={13} color={p.faint} />
            </div>
            <Progress k={k} pct={62} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={num(k, 10.5, { color: p.accent, fontWeight: 700 })}>Rendering · 62%</span>
              <span style={num(k, 10.5, { color: p.faint })}>~40s left</span>
            </div>
          </div>
          {/* finished jobs */}
          {([
            ['Upscale 4× · v2 frame 2', '4096×3072 · 12 cr', '14:31 · 38s'],
            ['terrarium city · v2', '4 images · 16 cr · Aurora 2.1', '14:22 · 31s'],
            ['Vary subtle · v1 frame 3', '1 image · 4 cr', '14:05 · 24s'],
            ['terrarium city · v1', '4 images · 16 cr · Aurora 2.1', '13:58 · 33s'],
          ] as [string, string, string][]).map(([t, meta, when]) => (
            <div key={t} data-goto="gallery" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '9px 11px', borderRadius: k.radius.sm, border: `1px solid ${p.border}` }}>
              <span style={{ width: 22, height: 22, borderRadius: 11, background: mix(k.colors.success, 18, 'transparent'), display: 'grid', placeItems: 'center', color: p.success, flexShrink: 0 }}>
                <Check size={12} strokeWidth={3} />
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
                <span style={body(k, 12, { color: p.ink, fontWeight: 600, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{t}</span>
                <span style={body(k, 10, { color: p.faint, lineHeight: 1.25 })}>{meta}</span>
              </span>
              <span style={num(k, 10, { color: p.faint, whiteSpace: 'nowrap' })}>{when}</span>
            </div>
          ))}
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', borderTop: `1px solid ${p.border}`, paddingTop: 10 }}>
            <Clock size={13} color={p.faint} style={{ flexShrink: 0 }} />
            <span style={body(k, 10.5, { color: p.faint, lineHeight: 1.45 })}>
              Relax renders are free once fast credits run out — current wait ~9 min. <span data-goto="credits" style={{ color: p.accent, fontWeight: 700 }}>See costs</span>
            </span>
          </div>
        </Panel>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 2 · GALLERY — results grid                                               */
/* ======================================================================== */

/** Static "hover-style" action bar on a tile. */
function TileActions({ k, liked }: { k: Kit; liked?: boolean }) {
  const p = pal(k);
  return (
    <span style={{ position: 'absolute', left: 7, right: 7, bottom: 7, display: 'flex', alignItems: 'center', gap: 5, padding: '5px 7px', borderRadius: 999, background: 'rgba(0,0,0,0.42)', backdropFilter: 'blur(8px)' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', height: 19, padding: '0 8px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.28)', ...body(k, 9.5, { color: p.ink, fontWeight: 700, lineHeight: 1 }) }}>Vary</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', height: 19, padding: '0 8px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.28)', ...body(k, 9.5, { color: p.ink, fontWeight: 700, lineHeight: 1 }) }}>Upscale</span>
      <span style={{ flex: 1 }} />
      <Heart size={12} color={liked ? p.glow : p.ink} fill={liked ? p.glow : 'none'} />
      <Download size={12} color={p.ink} />
    </span>
  );
}

function GalleryScreen({ k }: { k: Kit }) {
  const p = pal(k);
  const caption = (title: string, meta: string) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1, padding: '7px 10px', background: p.panel }}>
      <span style={body(k, 11, { color: p.ink, fontWeight: 600, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{title}</span>
      <span style={body(k, 9.5, { color: p.faint, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{meta}</span>
    </div>
  );
  const tileBase: CSSProperties = { display: 'flex', flexDirection: 'column', borderRadius: k.radius.sm, overflow: 'hidden', border: `1px solid ${p.border}`, minHeight: 0 };
  return (
    <Shell k={k} active="gallery">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, padding: '16px 28px 16px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 23, { color: p.ink })}>Gallery</span>
          <span style={body(k, 12, { color: p.muted })}>Today · 29 Oct · 14 new assets</span>
          <span style={{ display: 'flex', gap: 6, paddingLeft: 8 }}>
            {['All', 'Images', 'Video', 'Upscales', 'Liked'].map((t, i) => (
              <Chip key={t} k={k} on={i === 0} goto="gallery">{t}</Chip>
            ))}
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, width: 220, padding: '0 12px', borderRadius: 999, border: `1px solid ${p.border}`, background: p.panel }}>
            <Search size={13} color={p.faint} />
            <span style={body(k, 12, { color: p.faint })}>Search your prompts…</span>
          </span>
          <AuroraBtn k={k} size="sm" goto="generate"><Sparkles size={13} /> New generation</AuroraBtn>
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 13, minHeight: 0 }}>
          {/* rendering batch */}
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 0), position: 'relative', filter: 'saturate(0.5) brightness(0.6)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 10px', background: p.panel }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={body(k, 11, { color: p.ink, fontWeight: 700 })}>terrarium city · v3 · batch of 4</span>
                <span style={num(k, 10, { color: p.accent, fontWeight: 700 })}>62%</span>
              </span>
              <Progress k={k} pct={62} />
            </div>
          </div>
          {/* v2 frames */}
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 2), position: 'relative' }}>
              <TileActions k={k} />
            </div>
            {caption('terrarium city · v2 · frame 1', `Aurora 2.1 · 4:3 · seed ${SEED}`)}
          </div>
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 3), position: 'relative' }}>
              <span style={{ position: 'absolute', top: 7, left: 7, display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: 'rgba(0,0,0,0.45)', padding: '2px 6px' }}>
                <span style={body(k, 8.5, { color: p.ink, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1.3 })}>UPSCALED 4×</span>
              </span>
              <TileActions k={k} />
            </div>
            {caption('terrarium city · v2 · frame 2', 'Upscale 4× · 4096×3072 · 12 cr')}
          </div>
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 4), position: 'relative' }}>
              <TileActions k={k} liked />
            </div>
            {caption('terrarium city · v2 · frame 4', `Aurora 2.1 · 4:3 · seed ${SEED}`)}
          </div>
          {/* video */}
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 6), position: 'relative' }}>
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <span style={{ width: 34, height: 34, borderRadius: 17, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', color: p.ink }}>
                  <Play size={15} />
                </span>
              </span>
              <span style={{ position: 'absolute', right: 8, top: 7, display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: 'rgba(0,0,0,0.45)', padding: '2px 6px', ...num(k, 9.5, { color: p.ink, fontWeight: 700 }) }}>0:10 · 1080p</span>
              <TileActions k={k} />
            </div>
            {caption('terrarium city flythrough', 'Aurora Motion 1.2 · 10s · 220 cr')}
          </div>
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 5), position: 'relative' }}>
              <TileActions k={k} />
            </div>
            {caption('terrarium city · v1 · frame 3 (vary)', 'Vary subtle · 4 cr')}
          </div>
          {/* flagged tile */}
          <div data-goto="gallery" style={{ ...tileBase, border: `1px dashed ${mix(k.colors.danger, 55, 'transparent')}` }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '0 18px', textAlign: 'center', background: mix(k.colors.danger, 7, 'transparent') }}>
              <span style={{ width: 32, height: 32, borderRadius: 16, background: mix(k.colors.danger, 18, 'transparent'), display: 'grid', placeItems: 'center', color: p.danger }}>
                <ShieldAlert size={16} />
              </span>
              <span style={body(k, 12, { color: p.ink, fontWeight: 700, lineHeight: 1.3 })}>Flagged by the safety checker</span>
              <span style={body(k, 10.5, { color: p.muted, lineHeight: 1.4 })}>Hidden from your public profile — likely a false positive. Reviews usually take under an hour.</span>
              <Chip k={k} goto="gallery" style={{ borderColor: p.borderHi }}>Request review</Chip>
            </div>
            {caption('terrarium city · v1 · frame 2', 'Held for review · not refunded')}
          </div>
          <div data-goto="gallery" style={tileBase}>
            <div style={{ flex: 1, background: art(k, 7), position: 'relative' }}>
              <TileActions k={k} />
            </div>
            {caption('terrarium city · v1 · frame 4', `Aurora 2.1 · 4:3 · seed ${SEED}`)}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={body(k, 11, { color: p.faint })}>32 assets this week · 2.4 GB · prompt search covers your full history</span>
          <span style={{ flex: 1 }} />
          <span data-goto="credits" style={body(k, 11.5, { color: p.accent, fontWeight: 700 })}>Vary 4 cr · Upscale 12 cr — see all costs →</span>
        </div>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 3 · CREDITS — balance, costs, plans, usage                               */
/* ======================================================================== */

const COSTS: [string, string][] = [
  ['Image · Aurora 2.1 · 1024²', '4 cr'],
  ['Image · Turbo draft', '2 cr'],
  ['Vary · subtle or strong', '4 cr'],
  ['Upscale 4× · 4096px', '12 cr'],
  ['Video · 5s · 720p', '60 cr'],
  ['Video · 10s · 1080p', '220 cr'],
];

interface PlanDef { name: string; price: string; yearly: string; pool: string; math: string; feats: string[]; cta: string; current?: boolean; hot?: boolean }
const PLANS: PlanDef[] = [
  { name: 'Starter', price: '$12', yearly: '$115/yr · save 20%', pool: '400 cr / mo', math: '≈ 100 images, or one 10s 1080p film + 45 images', feats: ['Commercial use included', '2 concurrent fast jobs', 'Watermark-free downloads'], cta: 'Switch to Starter' },
  { name: 'Studio', price: '$28', yearly: '$269/yr · save 20%', pool: '1,200 cr / mo', math: '≈ 300 images, or 5× 10s 1080p videos (1,100 cr)', feats: ['Everything in Starter', '4 concurrent fast jobs', 'Relax queue after fast credits'], cta: 'Current plan', current: true },
  { name: 'Pro', price: '$76', yearly: '$730/yr · save 20%', pool: '4,000 cr / mo', math: '≈ 1,000 images, or 18 videos (3,960 cr)', feats: ['Unlimited relax renders', 'Stealth mode · private by default', 'Priority render lane'], cta: 'Upgrade to Pro', hot: true },
];

const USAGE: [string, string, string, string][] = [
  ['14:36', 'Generate · terrarium city v3 · 4 images', '−16', '768'],
  ['14:31', 'Upscale 4× · v2 frame 2', '−12', '784'],
  ['14:22', 'Generate · terrarium city v2 · 4 images', '−16', '796'],
  ['14:05', 'Vary subtle · v1 frame 3', '−4', '812'],
  ['13:58', 'Generate · terrarium city v1 · 4 images', '−16', '816'],
  ['11:47', 'Video · terrarium city flythrough · 10s · 1080p', '−220', '832'],
];

function CreditsScreen({ k }: { k: Kit }) {
  const p = pal(k);
  return (
    <Shell k={k} active="credits">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, padding: '16px 28px 18px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 23, { color: p.ink })}>Credits & plans</span>
          <span style={body(k, 12, { color: p.muted })}>Studio plan · renews 18 Nov 2026</span>
          <span style={{ flex: 1 }} />
          <GhostBtn k={k} goto="credits"><Zap size={13} color={p.accent} /> Top up · 1,000 cr for $15</GhostBtn>
          <AuroraBtn k={k} size="sm" goto="credits">Upgrade to Pro</AuroraBtn>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 14, minHeight: 0 }}>
          {/* left: balance + costs */}
          <div style={{ width: 348, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 13, minHeight: 0 }}>
            <Panel k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Label k={k}>CURRENT BALANCE</Label>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
                <span style={num(k, 36, { color: p.ink, fontWeight: 800, letterSpacing: '-0.02em' })}>768</span>
                <span style={body(k, 14, { color: p.muted })}>of 1,200 cr monthly</span>
              </span>
              <Progress k={k} pct={64} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={body(k, 11, { color: p.faint })}>64% remaining</span>
                <span style={body(k, 11, { color: p.faint })}>renews in 20 days</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, borderTop: `1px solid ${p.border}`, paddingTop: 10 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={body(k, 12, { color: p.muted })}>Spent today · terrarium session</span>
                  <span style={num(k, 12, { color: p.ink, fontWeight: 700 })}>−284 cr</span>
                </span>
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={body(k, 12, { color: p.muted })}>Earlier this cycle (since 18 Oct)</span>
                  <span style={num(k, 12, { color: p.ink, fontWeight: 700 })}>−148 cr</span>
                </span>
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={body(k, 12, { color: p.muted })}>Next image at current settings</span>
                  <span style={num(k, 12, { color: p.accent, fontWeight: 700 })}>4 cr → 764 left</span>
                </span>
              </div>
            </Panel>
            <Panel k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
              <Label k={k}>WHAT ACTIONS COST</Label>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                {COSTS.map(([a, c], i) => (
                  <span key={a} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, borderTop: i ? `1px solid ${p.border}` : undefined, minHeight: 0 }}>
                    <span style={{ flex: 1, ...body(k, 12.5, { color: p.ink }) }}>{a}</span>
                    <span style={num(k, 12.5, { color: p.muted, fontWeight: 700 })}>{c}</span>
                  </span>
                ))}
              </div>
              <span style={body(k, 10.5, { color: p.faint, lineHeight: 1.45, borderTop: `1px solid ${p.border}`, paddingTop: 9 })}>Failed jobs refund automatically. Flagged frames are held for review, not refunded.</span>
            </Panel>
          </div>
          {/* right: plans + usage */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0, minHeight: 0 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              {PLANS.map((pl) => (
                <Panel key={pl.name} k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, ...(pl.hot ? { border: `1px solid ${mix(k.colors.accent, 65, 'transparent')}`, background: 'rgba(255,255,255,0.07)' } : {}), ...(pl.current ? { border: `1px solid ${p.borderHi}` } : {}) }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={display(k, 16, { color: pl.hot ? p.accent : p.ink })}>{pl.name}</span>
                    {pl.current && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: p.panelHi, padding: '2px 6px' }}>
                        <span style={body(k, 8.5, { color: p.ink, fontWeight: 800, letterSpacing: '0.1em', lineHeight: 1.3 })}>CURRENT</span>
                      </span>
                    )}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 5 }}>
                    <span style={num(k, 25, { color: p.ink, fontWeight: 800 })}>{pl.price}</span>
                    <span style={body(k, 11.5, { color: p.muted })}>/mo</span>
                  </span>
                  <span style={body(k, 10.5, { color: p.faint })}>{pl.yearly}</span>
                  <span style={num(k, 12.5, { color: p.ink, fontWeight: 700 })}>{pl.pool}</span>
                  <span style={body(k, 10.5, { color: p.muted, lineHeight: 1.45 })}>{pl.math}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, borderTop: `1px solid ${p.border}`, paddingTop: 8 }}>
                    {pl.feats.map((f) => (
                      <span key={f} style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                        <Check size={11} color={p.success} strokeWidth={3} style={{ flexShrink: 0, position: 'relative', top: 2 }} />
                        <span style={body(k, 10.5, { color: p.muted, lineHeight: 1.35 })}>{f}</span>
                      </span>
                    ))}
                  </div>
                  <span style={{ flex: 1 }} />
                  {pl.hot ? (
                    <AuroraBtn k={k} size="sm" goto="credits" style={{ width: '100%' }}>{pl.cta}</AuroraBtn>
                  ) : (
                    <GhostBtn k={k} goto="credits" style={{ width: '100%', height: 32, ...(pl.current ? { color: p.faint, borderColor: p.border } : {}) }}>{pl.cta}</GhostBtn>
                  )}
                </Panel>
              ))}
            </div>
            <Panel k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderBottom: `1px solid ${p.border}` }}>
                <Label k={k}>USAGE · TODAY, 29 OCT</Label>
                <span style={{ flex: 1 }} />
                <span style={body(k, 10.5, { color: p.faint })}>Opening balance 1,052 cr · spent 284 cr</span>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                {USAGE.map(([t, a, c, b], i) => (
                  <span key={t} data-goto="gallery" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', borderTop: i ? `1px solid ${p.border}` : undefined, minHeight: 0 }}>
                    <span style={{ width: 42, ...num(k, 11, { color: p.faint }) }}>{t}</span>
                    <span style={{ flex: 1, ...body(k, 12, { color: p.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{a}</span>
                    <span style={{ width: 48, textAlign: 'right', ...num(k, 12, { color: p.danger, fontWeight: 700 }) }}>{c}</span>
                    <span style={{ width: 72, textAlign: 'right', ...num(k, 12, { color: p.muted }) }}>{b} cr</span>
                  </span>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 4 · EXPLORE — community feed                                             */
/* ======================================================================== */

const CREATORS: [string, string, string][] = [
  ['VG', 'voxelgarden', '24.1k followers'],
  ['AR', 'anna.renders', '12.4k followers'],
  ['KL', 'kiln_', '8.7k followers'],
  ['DF', 'drift.films', '31.6k followers'],
  ['OS', 'oto.studio', '5.2k followers'],
];

interface FeedCard { prompt: string; by: string; remixes: string; artI: number; video?: string; mine?: boolean }
const FEED: FeedCard[] = [
  { prompt: PROMPT, by: 'voxelgarden', remixes: '312', artI: 0, mine: true },
  { prompt: 'a jellyfish made of blown glass floating in a dark void, caustic light, macro photography', by: 'kiln_', remixes: '86', artI: 2 },
  { prompt: 'FPV drone shot racing through a slot canyon at golden hour, motion blur, cinematic', by: 'drift.films', remixes: '204', artI: 4, video: '0:08' },
  { prompt: 'editorial portrait of a ceramicist in her sunlit studio, 85mm, Kodak Portra 400', by: 'anna.renders', remixes: '57', artI: 3 },
  { prompt: 'isometric cutaway of a tiny ramen shop at night, warm lantern glow, octane render', by: 'voxelgarden', remixes: '141', artI: 5 },
  { prompt: 'brutalist greenhouse on a sea cliff, morning fog, long exposure', by: 'oto.studio', remixes: '73', artI: 7 },
];

function ExploreScreen({ k }: { k: Kit }) {
  const p = pal(k);
  return (
    <Shell k={k} active="explore">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, padding: '16px 28px 18px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 23, { color: p.ink })}>Explore</span>
          <span style={{ display: 'flex', gap: 6, paddingLeft: 6 }}>
            {['For you', 'Hot', 'Top · week', 'New'].map((t, i) => (
              <Chip key={t} k={k} on={i === 0} goto="explore">{t}</Chip>
            ))}
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, width: 240, padding: '0 12px', borderRadius: 999, border: `1px solid ${p.border}`, background: p.panel }}>
            <Search size={13} color={p.faint} />
            <span style={body(k, 12, { color: p.faint })}>Search prompts, creators…</span>
          </span>
          <span style={{ display: 'inline-flex', padding: 2, borderRadius: 999, border: `1px solid ${p.border}`, gap: 2 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 12px', borderRadius: 999, background: p.panelHi, ...body(k, 11, { color: p.ink, fontWeight: 700, lineHeight: 1 }) }}>Images</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 12px', borderRadius: 999, ...body(k, 11, { color: p.faint, fontWeight: 600, lineHeight: 1 }) }}>Video</span>
          </span>
        </div>
        {/* featured creator strip */}
        <Panel k={k} pad={12} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Label k={k}>FEATURED CREATORS</Label>
          {CREATORS.map(([ini, name, fol]) => (
            <span key={name} data-goto="explore" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 12px 0 5px', borderRadius: 999, border: `1px solid ${p.border}`, background: p.panel }}>
              <span style={{ width: 28, height: 28, borderRadius: 14, background: p.aurora, display: 'grid', placeItems: 'center' }}>
                <span style={body(k, 10, { color: p.onPrimary, fontWeight: 800, lineHeight: 1 })}>{ini}</span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <span style={body(k, 11.5, { color: p.ink, fontWeight: 700, lineHeight: 1.2 })}>@{name}</span>
                <span style={body(k, 9.5, { color: p.faint, lineHeight: 1.2 })}>{fol}</span>
              </span>
              <span style={body(k, 10.5, { color: p.accent, fontWeight: 700 })}>Follow</span>
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <span style={body(k, 11, { color: p.faint })}>Curated weekly</span>
        </Panel>
        {/* feed grid */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 13, minHeight: 0 }}>
          {FEED.map((f) => (
            <div key={f.prompt} style={{ display: 'flex', flexDirection: 'column', borderRadius: k.radius.sm, overflow: 'hidden', border: `1px solid ${f.mine ? mix(k.colors.accent, 55, 'transparent') : p.border}`, minHeight: 0 }}>
              <div style={{ flex: 1, background: art(k, f.artI), position: 'relative', minHeight: 0 }}>
                {f.mine && (
                  <span style={{ position: 'absolute', top: 8, left: 8, display: 'inline-flex', alignItems: 'center', gap: 5, borderRadius: 999, background: p.aurora, padding: '3px 9px' }}>
                    <Sparkles size={10} color={p.onPrimary} />
                    <span style={body(k, 9.5, { color: p.onPrimary, fontWeight: 800, lineHeight: 1.3 })}>You remixed this today</span>
                  </span>
                )}
                {f.video && (
                  <>
                    <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                      <span style={{ width: 32, height: 32, borderRadius: 16, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', color: p.ink }}>
                        <Play size={14} />
                      </span>
                    </span>
                    <span style={{ position: 'absolute', right: 8, top: 8, display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: 'rgba(0,0,0,0.45)', padding: '2px 6px', ...num(k, 9.5, { color: p.ink, fontWeight: 700 }) }}>{f.video}</span>
                  </>
                )}
              </div>
              {/* prompt-reveal panel */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '9px 11px', background: 'rgba(255,255,255,0.05)', borderTop: `1px solid ${p.border}` }}>
                <span style={body(k, 11, { color: p.ink, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' })}>“{f.prompt}”</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 8, background: p.aurora }} />
                  <span style={body(k, 10.5, { color: p.muted, fontWeight: 600 })}>@{f.by}</span>
                  <span style={{ flex: 1 }} />
                  <span data-goto="explore" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 21, padding: '0 8px', borderRadius: 999, border: `1px solid ${p.border}`, ...num(k, 10, { color: p.muted, fontWeight: 700 }) }}>
                    <Shuffle size={10} /> {f.remixes} remixes
                  </span>
                  <span data-goto="generate" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 21, padding: '0 9px', borderRadius: 999, background: p.panelHi, border: `1px solid ${p.borderHi}`, ...body(k, 10, { color: p.ink, fontWeight: 700, lineHeight: 1 }) }}>
                    <Wand2 size={10} /> Use prompt
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ---------- registration ---------- */

export const LUMEN_SCREENS: KitScreenDef[] = [
  { id: 'generate', name: 'Generate', C: GenerateScreen },
  { id: 'gallery', name: 'Gallery', C: GalleryScreen },
  { id: 'credits', name: 'Credits', C: CreditsScreen },
  { id: 'explore', name: 'Explore', C: ExploreScreen },
];
