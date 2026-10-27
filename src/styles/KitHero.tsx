import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Bell, Check, Heart, Home, Search, ShoppingBag, Sparkles, Star, Trophy, Users, MessageCircle, Paperclip, Mic, Zap, BarChart3, Layers } from 'lucide-react';
import type { Kit } from './kits';

export const HERO_W = 1280;
export const HERO_H = 800;

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontStyle: k.fonts.display.italic ? 'italic' : undefined,
  textTransform: k.fonts.display.upper ? 'uppercase' : undefined,
  fontSize: size,
  lineHeight: 1.02,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({ fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`, fontWeight: k.fonts.body.weight, fontSize: size, lineHeight: 1.5, ...extra });
const mono = (k: Kit, size: number): CSSProperties => ({ fontFamily: `'${k.fonts.mono ?? k.fonts.body.family}', ui-monospace, monospace`, fontSize: size });

/* ---------- shared kit components (also shown on the detail page) ---------- */

export function KButton({ k, kind = 'primary', children, size = 'md', icon, style }: { k: Kit; kind?: 'primary' | 'secondary' | 'ghost'; children: ReactNode; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode; style?: CSSProperties }) {
  const h = { sm: 36, md: 46, lg: 56 }[size];
  const c = k.colors;
  const brutal = k.id === 'brutal';
  const look: CSSProperties =
    kind === 'primary'
      ? { background: c.primary, color: c.onPrimary, border: brutal ? `2px solid ${c.ink}` : '1px solid transparent', boxShadow: brutal ? k.shadow : undefined }
      : kind === 'secondary'
        ? { background: 'transparent', color: c.ink, border: `${brutal ? 2 : 1.5}px solid ${brutal ? c.ink : k.id === 'pedalyn' ? 'rgba(28,20,16,0.35)' : c.border}`, boxShadow: brutal ? k.shadow : undefined }
        : { background: 'transparent', color: c.ink, border: '1px solid transparent' };
  return (
    <span data-m={`button ${kind}`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: h, padding: `0 ${size === 'lg' ? 28 : size === 'md' ? 22 : 14}px`, borderRadius: k.radius.button, whiteSpace: 'nowrap', ...body(k, size === 'sm' ? 13.5 : 15.5, { fontWeight: 600, lineHeight: 1 }), ...look, ...style }}>
      {children}
      {icon}
    </span>
  );
}

export function KInput({ k, label, value, placeholder }: { k: Kit; label: string; value?: string; placeholder?: string }) {
  const c = k.colors;
  return (
    <div data-m="field" style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      <span style={body(k, 13, { fontWeight: 600, color: c.ink })}>{label}</span>
      <div style={{ height: 46, borderRadius: Math.min(k.radius.md, 14), border: `${k.id === 'brutal' ? 2 : 1}px solid ${k.id === 'brutal' ? c.ink : c.border}`, background: c.raised, display: 'flex', alignItems: 'center', padding: '0 14px', ...body(k, 15, { color: value ? c.ink : c.muted }) }}>{value ?? placeholder}</div>
    </div>
  );
}

export function KBadge({ k, children, tone = 'accent' }: { k: Kit; children: ReactNode; tone?: 'accent' | 'success' | 'neutral' }) {
  const c = k.colors;
  const col = tone === 'success' ? c.success : tone === 'neutral' ? c.muted : c.accent;
  return <span style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 10px', borderRadius: 999, background: `color-mix(in srgb, ${col} 16%, transparent)`, color: k.id === 'luxury-dark' || k.mode === 'dark' ? col : `color-mix(in srgb, ${col} 85%, ${c.ink})`, ...body(k, 12.5, { fontWeight: 650, lineHeight: 1 }) }}>{children}</span>;
}

export function KCard({ k, children, style, pad }: { k: Kit; children: ReactNode; style?: CSSProperties; pad?: number }) {
  const c = k.colors;
  const glass = c.surface.startsWith('rgba');
  return (
    <div
      data-m="card"
      style={{
        background: c.surface,
        borderRadius: k.radius.lg,
        padding: pad ?? k.spacing.card,
        border: `${k.id === 'brutal' ? 2 : 1}px solid ${k.id === 'brutal' ? c.ink : c.border}`,
        boxShadow: k.shadow === 'none' ? undefined : k.shadow,
        backdropFilter: glass ? 'blur(20px) saturate(160%)' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Nav({ k, dark, inverse }: { k: Kit; dark?: boolean; inverse?: boolean }) {
  const c = k.colors;
  const ink = inverse ? c.surface : c.ink;
  return (
    <nav data-m="nav" style={{ display: 'flex', alignItems: 'center', gap: 36, height: 84, padding: '0 64px' }}>
      <span style={display(k, 30, { color: ink, lineHeight: 1, textTransform: 'none', letterSpacing: '-0.03em' })}>{k.hero.brand}</span>
      <span style={{ display: 'flex', gap: 30 }}>
        {k.hero.nav.map((n) => (
          <span key={n} style={body(k, 15, { color: inverse ? 'rgba(255,255,255,0.82)' : c.muted, fontWeight: 500 })}>
            {n}
          </span>
        ))}
      </span>
      <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
        {dark !== undefined && <span style={body(k, 15, { color: ink, fontWeight: 600 })}>Log in</span>}
        <KButton k={k} size="sm">
          {k.hero.cta}
        </KButton>
      </span>
    </nav>
  );
}

/* ---------- layouts ---------- */

function Wordmark({ k }: { k: Kit }) {
  const c = k.colors;
  const pedal = k.id === 'pedalyn';
  return (
    <div style={{ position: 'relative', height: '100%', background: pedal ? `radial-gradient(90% 70% at 70% 20%, ${c.glow} 0%, ${c.bg} 55%)` : `radial-gradient(70% 60% at 80% 10%, ${c.glow}, ${c.bg} 70%)`, overflow: 'hidden' }}>
      {/* sun rays */}
      {pedal && <div style={{ position: 'absolute', inset: 0, background: 'repeating-conic-gradient(from 200deg at 50% 0%, rgba(255,255,255,0.06) 0 8deg, transparent 8deg 20deg)' }} />}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 36, height: 88, padding: '0 64px' }}>
        <span style={display(k, 34, { color: pedal ? c.surface : c.ink, textTransform: 'none' })}>{k.hero.brand}</span>
        <span style={{ display: 'flex', gap: 30 }}>
          {k.hero.nav.map((n) => (
            <span key={n} style={body(k, 15, { color: pedal ? 'rgba(251,241,228,0.85)' : c.muted, fontWeight: 500 })}>
              {n}
            </span>
          ))}
        </span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
          {[ShoppingBag, Heart].map((I, i) => (
            <span key={i} style={{ width: 46, height: 46, borderRadius: 23, display: 'grid', placeItems: 'center', background: pedal ? 'rgba(255,255,255,0.14)' : c.raised, color: pedal ? c.surface : c.ink }}>
              <I size={19} />
            </span>
          ))}
          <span style={body(k, 15, { color: pedal ? c.surface : c.ink, marginLeft: 8 })}>
            Hello, <b>Sam</b>
          </span>
        </span>
      </div>
      {/* giant wordmark */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: pedal ? 150 : 120, textAlign: 'center', ...display(k, pedal ? 330 : 230, { color: pedal ? c.surface : c.primary, lineHeight: 0.85, textTransform: 'none', opacity: pedal ? 1 : 0.95 }) }}>{k.hero.brand}</div>
      {/* product silhouette */}
      <svg viewBox="0 0 400 520" style={pedal ? { position: 'absolute', left: '50%', top: 110, width: 380, transform: 'translateX(-50%)' } : { position: 'absolute', right: 80, top: 360, width: 240 }}>
        {pedal ? (
          <g fill="none" stroke={c.ink} strokeLinecap="round">
            <path d="M40 140 C120 120 280 120 360 140" strokeWidth="22" />
            <path d="M200 70 L200 470" strokeWidth="34" stroke="#d9d4cc" />
            <path d="M200 70 L200 470" strokeWidth="10" stroke="#8f8a82" />
            <ellipse cx="200" cy="60" rx="60" ry="26" fill={c.ink} />
            <path d="M120 150 C150 260 170 330 200 470 M280 150 C250 260 230 330 200 470" strokeWidth="3" />
            <rect x="170" y="430" width="60" height="90" rx="20" fill={c.ink} />
          </g>
        ) : (
          <g>
            <circle cx="200" cy="250" r="150" fill={c.accent} />
            <circle cx="160" cy="220" r="22" fill={c.ink} />
            <circle cx="240" cy="220" r="22" fill={c.ink} />
            <path d="M150 300 Q200 350 250 300" stroke={c.ink} strokeWidth="14" fill="none" strokeLinecap="round" />
            <path d="M80 120 l20 -50 l20 50 z M300 120 l20 -50 l20 50 z" fill={c.primary} />
          </g>
        )}
      </svg>
      {/* headline block */}
      <div style={{ position: 'absolute', left: 64, bottom: 72, display: 'flex', flexDirection: 'column', gap: 16, width: 470 }}>
        <span style={display(k, 58, { color: pedal ? c.surface : c.ink, letterSpacing: '-0.035em', textTransform: 'none' })}>{k.hero.headline}</span>
        <span style={body(k, 18, { color: pedal ? 'rgba(251,241,228,0.85)' : c.muted })}>{k.hero.sub}</span>
        <span style={{ display: 'flex', gap: 12, marginTop: 10 }}>
          <KButton k={k} size="lg" style={pedal ? { background: c.surface, color: c.ink } : undefined}>
            {k.hero.cta}
          </KButton>
          <KButton k={k} kind="secondary" size="lg" style={pedal ? { color: c.surface, borderColor: 'rgba(251,241,228,0.7)' } : undefined}>
            {k.hero.cta2}
          </KButton>
        </span>
      </div>
      {/* product card */}
      <KCard k={k} pad={14} style={{ position: 'absolute', right: pedal ? 64 : 340, bottom: 72, width: pedal ? 420 : 380, display: 'flex', gap: 18, background: c.surface, border: 'none' }}>
        <div style={{ width: 150, height: 130, borderRadius: k.radius.md, background: pedal ? c.ink : c.raised, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <svg width="110" height="70" viewBox="0 0 110 70" fill="none" stroke={pedal ? '#e8e2d8' : c.primary} strokeWidth="3">
            <circle cx="24" cy="48" r="19" />
            <circle cx="86" cy="48" r="19" />
            <path d="M24 48 L48 20 L70 20 L86 48 M48 20 L60 48 L24 48" />
          </svg>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
          <span style={body(k, 13.5, { color: c.muted })}>{k.hero.card.meta}</span>
          <span style={display(k, 24, { color: c.ink, textTransform: 'none', letterSpacing: '-0.02em', lineHeight: 1.1 })}>{k.hero.card.title}</span>
          <span style={body(k, 14, { color: c.muted, lineHeight: 1.45 })}>{k.hero.card.body}</span>
        </div>
      </KCard>
    </div>
  );
}

function GlowDash({ k }: { k: Kit }) {
  const c = k.colors;
  const dev = k.id === 'dev-terminal';
  const panel: CSSProperties = { background: c.surface, border: `1px solid ${c.border}`, borderRadius: k.radius.lg };
  return (
    <div style={{ position: 'relative', height: '100%', background: `radial-gradient(60% 50% at 30% 0%, ${c.glow}55, transparent 60%), ${c.bg}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: 76, padding: '0 28px', borderBottom: `1px solid ${c.border}` }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg, ${c.primary}, ${c.glow})`, display: 'grid', placeItems: 'center', color: '#fff' }}>{dev ? <Zap size={18} /> : <Trophy size={18} />}</span>
          <span style={display(k, 18, { color: c.ink, letterSpacing: 0 })}>{k.hero.brand}</span>
        </span>
        {k.hero.nav.map((n) => (
          <span key={n} style={body(k, 14, { color: c.muted, fontWeight: 600 })}>
            {n}
          </span>
        ))}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
          <KButton k={k} kind="secondary" size="sm">
            Log in
          </KButton>
          <KButton k={k} size="sm" style={{ background: `linear-gradient(135deg, ${c.primary}, ${dev ? c.accent : c.glow})` }}>
            {dev ? 'Get started' : 'Register'}
          </KButton>
        </span>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20 }}>
        <div style={{ width: 64, ...panel, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, padding: '18px 0' }}>
          {[Home, BarChart3, Trophy, Users, Bell, Layers].map((I, i) => (
            <span key={i} style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: i === 0 ? c.raised : 'transparent', color: i === 0 ? c.accent : c.muted }}>
              <I size={19} />
            </span>
          ))}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 20, flex: 1 }}>
            <div style={{ flex: 1.7, borderRadius: k.radius.lg, padding: 36, background: dev ? `linear-gradient(135deg, ${c.raised}, ${c.surface})` : `linear-gradient(120deg, ${c.primary}, ${c.glow} 70%)`, border: `1px solid ${c.border}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 280, position: 'relative', overflow: 'hidden' }}>
              {!dev && <div style={{ position: 'absolute', right: -40, top: -40, width: 300, height: 300, borderRadius: 150, background: `radial-gradient(circle, ${c.accent}66, transparent 70%)` }} />}
              <KBadge k={k} tone={dev ? 'success' : 'accent'}>
                {dev ? <Check size={13} /> : <Trophy size={13} />} {k.hero.eyebrow}
              </KBadge>
              <span style={display(k, dev ? 54 : 62, { color: dev ? c.ink : '#fff', lineHeight: 0.95, position: 'relative' })}>{k.hero.headline}</span>
              {dev ? (
                <div style={{ ...mono(k, 15), color: c.ink, background: c.bg, border: `1px solid ${c.border}`, borderRadius: k.radius.md, padding: '14px 16px', display: 'flex', gap: 12 }}>
                  <span style={{ color: c.success }}>$</span> npx relay deploy <span style={{ marginLeft: 'auto', color: c.muted }}>⌘C</span>
                </div>
              ) : (
                <span style={body(k, 16, { color: 'rgba(255,255,255,0.85)', maxWidth: 420 })}>{k.hero.sub}</span>
              )}
            </div>
            <div style={{ flex: 1, ...panel, padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={body(k, 14, { color: c.muted, fontWeight: 600 })}>{k.hero.card.title}</span>
                <KBadge k={k} tone="success">
                  {dev ? 'Ready' : 'Verify'}
                </KBadge>
              </span>
              <span style={{ display: 'flex', gap: 8 }}>
                {(dev ? ['3', '1', '2'] : ['J', 'D', '0', '9', 'F', '0']).map((ch, i) => (
                  <span key={i} style={{ flex: 1, height: 52, borderRadius: 10, background: c.raised, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', ...mono(k, 20), color: c.ink, fontWeight: 700 }}>
                    {ch}
                  </span>
                ))}
              </span>
              {k.hero.stats.map(([v, l]) => (
                <span key={l} style={{ display: 'flex', justifyContent: 'space-between', ...body(k, 14, { color: c.muted }) }}>
                  {l} <b style={{ color: c.ink }}>{v}</b>
                </span>
              ))}
            </div>
          </div>
          <div style={{ ...panel, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={display(k, 20, { color: c.ink, textTransform: 'none', letterSpacing: 0 })}>{dev ? 'Latest deploy' : 'Winning hash'}</span>
              <span style={body(k, 13.5, { color: c.muted })}>{dev ? k.hero.card.body : 'A cryptographic value that proves the round was fair.'}</span>
            </span>
            <span style={{ marginLeft: 'auto', ...mono(k, 14), color: c.ink, background: c.bg, border: `1px solid ${c.border}`, borderRadius: k.radius.md, padding: '12px 16px' }}>
              {dev ? 'sha 8d175d2 · main · 38s' : '00000…8D175D2D7773965780'}
              <span style={{ color: c.accent }}>{dev ? '' : '1FA9DBFD'}</span>
            </span>
          </div>
        </div>
        <div style={{ width: 280, ...panel, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, ...body(k, 15, { color: c.ink, fontWeight: 700 }) }}>
            <MessageCircle size={17} /> {dev ? 'Logs' : 'Chat'}
            <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, ...body(k, 12.5, { color: c.muted }) }}>
              <span style={{ width: 7, height: 7, borderRadius: 4, background: c.success }} /> {k.hero.stats[1][0]}
            </span>
          </span>
          {(dev
            ? [['12:09:01', 'Build started'], ['12:09:24', 'Bundled 214 modules'], ['12:09:38', 'Deployed to 312 regions'], ['12:09:39', 'Health check passed']]
            : [['starz39', 'Another spin, fingers crossed'], ['CryptoFox', 'gl guys 🍀'], ['Zero', '1 ticket only'], ['ToxicBear', 'jackpot looks fat']]
          ).map(([a, b]) => (
            <div key={a} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={body(k, 12.5, { color: dev ? c.muted : c.accent, fontWeight: 700, ...(dev ? mono(k, 12) : {}) })}>{a}</span>
              <span style={{ alignSelf: 'flex-start', background: c.raised, border: `1px solid ${c.border}`, borderRadius: 10, padding: '8px 12px', ...body(k, 13.5, { color: c.ink, lineHeight: 1.35 }) }}>{b}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Editorial({ k }: { k: Kit }) {
  const c = k.colors;
  const lux = k.id === 'luxury-dark';
  return (
    <div style={{ height: '100%', background: c.bg, display: 'flex', flexDirection: 'column', padding: '0 72px' }}>
      <div style={{ display: 'flex', alignItems: 'center', height: 96, borderBottom: `1px solid ${c.border}`, gap: 32 }}>
        <span style={body(k, 13, { color: c.muted, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 600 })}>{k.hero.nav.slice(0, 2).join('   ·   ')}</span>
        <span style={{ flex: 1, textAlign: 'center', ...display(k, 40, { color: c.ink, letterSpacing: lux ? '0.12em' : '-0.02em', textTransform: lux ? 'uppercase' : 'none' }) }}>{k.hero.brand}</span>
        <span style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Search size={18} color={c.ink} />
          <KButton k={k} size="sm">
            {k.hero.cta}
          </KButton>
        </span>
      </div>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 56, padding: '48px 0 56px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <span style={body(k, 13, { color: c.accent, letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 700 })}>{k.hero.eyebrow}</span>
          <span style={display(k, lux ? 92 : 98, { color: c.ink, lineHeight: 0.95 })}>{k.hero.headline}</span>
          <span style={body(k, 20, { color: c.muted, maxWidth: 560, fontStyle: lux ? 'normal' : 'italic', fontFamily: lux ? undefined : `'${k.fonts.display.family}', serif`, fontSize: lux ? 18 : 24, lineHeight: 1.4 })}>{k.hero.sub}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 'auto' }}>
            <KButton k={k} size="lg" icon={<ArrowRight size={18} />}>
              {k.hero.cta2}
            </KButton>
            <span style={body(k, 14, { color: c.muted })}>
              By <b style={{ color: c.ink }}>Samir Haddad</b> · 22 min read
            </span>
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ flex: 1, borderRadius: k.radius.lg, background: lux ? `linear-gradient(180deg, #2a2216, ${c.bg})` : 'linear-gradient(180deg,#d9d2c3,#ebe5d8 55%,#cfc6b4)', position: 'relative', overflow: 'hidden', border: `1px solid ${c.border}` }}>
            <div style={{ position: 'absolute', left: '50%', top: '34%', width: 120, height: 120, borderRadius: 60, transform: 'translate(-50%,-50%)', background: lux ? c.primary : '#fbf8f1', opacity: lux ? 0.75 : 1, boxShadow: lux ? `0 0 80px ${c.primary}` : undefined }} />
            <svg viewBox="0 0 400 200" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0, width: '100%', height: '55%' }}>
              <path d="M0 120 C80 90 140 140 220 110 C300 80 340 120 400 100 L400 200 L0 200 Z" fill={lux ? '#1a150d' : '#b7ac97'} />
              <path d="M0 150 C100 130 180 170 260 150 C320 136 360 150 400 140 L400 200 L0 200 Z" fill={lux ? '#120f09' : '#a0947d'} />
            </svg>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', borderTop: `1px solid ${c.border}`, paddingTop: 18 }}>
            <span style={display(k, 44, { color: c.accent, lineHeight: 0.9 })}>02</span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={display(k, 22, { color: c.ink, lineHeight: 1.1, textTransform: 'none', letterSpacing: '-0.01em' })}>{k.hero.card.title}</span>
              <span style={body(k, 14, { color: c.muted })}>{k.hero.card.body}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bento({ k }: { k: Kit }) {
  const c = k.colors;
  const brutal = k.id === 'brutal';
  const tile = (bg: string, children: ReactNode, style: CSSProperties = {}) => (
    <KCard k={k} style={{ background: bg, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden', position: 'relative', ...style }}>
      {children}
    </KCard>
  );
  return (
    <div style={{ height: '100%', background: brutal ? c.bg : `radial-gradient(60% 40% at 50% 0%, ${c.glow}, ${c.bg} 70%)`, display: 'flex', flexDirection: 'column' }}>
      <Nav k={k} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 18, padding: '28px 0 36px' }}>
        <KBadge k={k}>
          <Sparkles size={13} /> {k.hero.eyebrow}
        </KBadge>
        <span style={display(k, brutal ? 66 : 64, { color: c.ink, maxWidth: 860, lineHeight: 1 })}>{k.hero.headline}</span>
        <span style={body(k, 18, { color: c.muted, maxWidth: 560 })}>{k.hero.sub}</span>
        <span style={{ display: 'flex', gap: 12 }}>
          <KButton k={k} icon={<ArrowRight size={17} />}>
            {k.hero.cta}
          </KButton>
          <KButton k={k} kind="secondary">
            {k.hero.cta2}
          </KButton>
        </span>
      </div>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: k.spacing.gap, padding: '0 64px 48px' }}>
        {tile(
          brutal ? c.accent : c.surface,
          <>
            <span style={body(k, 14, { color: c.muted, fontWeight: 600 })}>{k.hero.card.title}</span>
            <span style={display(k, 30, { color: c.ink, textTransform: 'none' })}>{k.hero.card.meta}</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, paddingTop: 10 }}>
              {[38, 52, 44, 70, 58, 82, 76, 94].map((h, i) => (
                <span key={i} style={{ flex: 1, height: `${h}%`, borderRadius: Math.min(k.radius.sm, 8), background: i === 7 ? c.primary : `color-mix(in srgb, ${c.primary} ${brutal ? 100 : 22}%, ${brutal ? c.surface : 'transparent'})`, border: brutal ? `2px solid ${c.ink}` : undefined }} />
              ))}
            </div>
          </>,
          { gridRow: 'span 2' },
        )}
        {tile(
          brutal ? c.raised : c.surface,
          <>
            <Zap size={22} color={c.primary} />
            <span style={display(k, 34, { color: c.ink, textTransform: 'none' })}>{k.hero.stats[0][0]}</span>
            <span style={body(k, 14, { color: c.muted })}>{k.hero.stats[0][1]}</span>
          </>,
        )}
        {tile(
          brutal ? c.primary : c.ink,
          <>
            <Users size={22} color={brutal ? c.ink : c.surface} />
            <span style={display(k, 34, { color: brutal ? c.ink : '#fff', textTransform: 'none' })}>{k.hero.stats[1][0]}</span>
            <span style={body(k, 14, { color: brutal ? c.ink : 'rgba(255,255,255,0.7)' })}>{k.hero.stats[1][1]}</span>
          </>,
        )}
        {tile(
          brutal ? c.glow : c.surface,
          <>
            <span style={body(k, 14, { color: c.muted, fontWeight: 600 })}>Team</span>
            <span style={{ display: 'flex' }}>
              {['#f59e0b', '#10b981', '#6366f1', '#ef4444'].map((col, i) => (
                <span key={col} style={{ width: 40, height: 40, borderRadius: 20, background: col, border: `3px solid ${brutal ? c.ink : c.surface}`, marginLeft: i ? -12 : 0 }} />
              ))}
            </span>
            <span style={body(k, 14, { color: c.ink, fontWeight: 600 })}>{k.hero.card.body}</span>
          </>,
          { gridColumn: 'span 2' },
        )}
      </div>
    </div>
  );
}

function Split({ k }: { k: Kit }) {
  const c = k.colors;
  const well = k.id === 'wellness';
  return (
    <div style={{ height: '100%', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <Nav k={k} dark={false} />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, padding: '24px 64px 64px', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <KBadge k={k} tone={well ? 'success' : 'accent'}>
            {k.hero.eyebrow}
          </KBadge>
          <span style={display(k, 70, { color: c.ink })}>{k.hero.headline}</span>
          <span style={body(k, 19, { color: c.muted, maxWidth: 480 })}>{k.hero.sub}</span>
          <span style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <KButton k={k} size="lg" icon={<ArrowRight size={18} />}>
              {k.hero.cta}
            </KButton>
            <KButton k={k} kind="secondary" size="lg">
              {k.hero.cta2}
            </KButton>
          </span>
          <span style={{ display: 'flex', gap: 36, marginTop: 18 }}>
            {k.hero.stats.map(([v, l]) => (
              <span key={l} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={display(k, 30, { color: c.ink, textTransform: 'none', letterSpacing: '-0.02em', ...(k.fonts.mono ? mono(k, 28) : {}) })}>{v}</span>
                <span style={body(k, 13.5, { color: c.muted })}>{l}</span>
              </span>
            ))}
          </span>
        </div>
        <div style={{ position: 'relative', height: 540, borderRadius: k.radius.lg + 8, background: well ? `radial-gradient(80% 70% at 30% 20%, ${c.glow}, ${c.raised} 70%)` : `linear-gradient(160deg, ${c.primary}, #082519)`, overflow: 'hidden' }}>
          {well ? (
            <svg viewBox="0 0 500 540" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <circle cx="330" cy="170" r="80" fill="#f2c9a5" opacity="0.8" />
              <path d="M0 380 C120 330 220 400 330 360 C420 330 470 360 500 350 L500 540 L0 540Z" fill="#a9b99f" />
              <path d="M0 440 C140 400 260 460 380 430 C440 416 480 430 500 424 L500 540 L0 540Z" fill="#7f9a7a" />
            </svg>
          ) : (
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(60% 50% at 80% 10%, ${c.accent}55, transparent 70%)` }} />
          )}
          <KCard k={k} style={{ position: 'absolute', left: 36, top: 44, width: 330, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', ...body(k, 14, { color: c.muted, fontWeight: 600 }) }}>
              {k.hero.card.title} <span>{k.hero.card.meta}</span>
            </span>
            <span style={well ? display(k, 30, { color: c.ink, textTransform: 'none' }) : { ...mono(k, 40), color: c.ink, fontWeight: 600, letterSpacing: '-0.02em' }}>{k.hero.card.body}</span>
            {well ? (
              <span style={{ height: 6, borderRadius: 3, background: c.raised }}>
                <span style={{ display: 'block', width: '38%', height: 6, borderRadius: 3, background: c.primary }} />
              </span>
            ) : (
              <svg viewBox="0 0 280 70" style={{ width: '100%', height: 70 }}>
                <path d="M0 55 C40 50 60 30 100 34 C140 38 160 14 200 18 C230 21 250 8 280 6" fill="none" stroke={c.success} strokeWidth="3" />
              </svg>
            )}
            <span style={{ display: 'flex', gap: 8 }}>
              <KButton k={k} size="sm">
                {well ? 'Play' : 'Send'}
              </KButton>
              <KButton k={k} size="sm" kind="secondary">
                {well ? 'Later' : 'Request'}
              </KButton>
            </span>
          </KCard>
          <KCard k={k} pad={16} style={{ position: 'absolute', right: 32, bottom: 40, width: 270, display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ width: 44, height: 44, borderRadius: well ? 22 : 12, background: c.accent, display: 'grid', placeItems: 'center', color: c.ink, flexShrink: 0 }}>{well ? <Star size={20} /> : <ArrowUpRight size={20} />}</span>
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={body(k, 14.5, { color: c.ink, fontWeight: 700 })}>{well ? '7-night streak' : 'Payout sent'}</span>
              <span style={body(k, 13, { color: c.muted })}>{well ? 'Your best week yet' : '€4,820 · arrives tomorrow'}</span>
            </span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

function Aurora({ k }: { k: Kit }) {
  const c = k.colors;
  const travel = k.id === 'travel-glass';
  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'hidden', background: travel ? `linear-gradient(180deg, ${c.glow} 0%, ${c.bg} 70%)` : c.bg }}>
      {!travel && (
        <>
          <div style={{ position: 'absolute', left: -120, top: -160, width: 700, height: 600, borderRadius: '50%', background: c.glow, filter: 'blur(90px)', opacity: 0.8 }} />
          <div style={{ position: 'absolute', right: -160, top: -100, width: 700, height: 560, borderRadius: '50%', background: c.accent, filter: 'blur(110px)', opacity: 0.45 }} />
          <div style={{ position: 'absolute', left: 300, bottom: -260, width: 800, height: 500, borderRadius: '50%', background: '#7ce0ff', filter: 'blur(110px)', opacity: 0.4 }} />
        </>
      )}
      {travel && (
        <svg viewBox="0 0 1280 800" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <circle cx="1120" cy="150" r="70" fill="#ffe3a3" opacity="0.9" />
          <path d="M0 520 C200 480 400 560 640 520 C880 480 1080 540 1280 510 L1280 800 L0 800Z" fill="#0b5a73" />
          <path d="M0 600 C240 570 460 640 720 600 C960 565 1120 610 1280 590 L1280 800 L0 800Z" fill="#08465a" />
          <path d="M0 690 C300 660 560 720 860 690 C1040 672 1180 690 1280 680 L1280 800 L0 800Z" fill="#f2d7a6" />
        </svg>
      )}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Nav k={k} inverse={travel} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 22, paddingTop: 40 }}>
          <KBadge k={k}>
            <Sparkles size={13} /> {k.hero.eyebrow}
          </KBadge>
          <span style={display(k, 82, { color: travel ? '#ffffff' : c.ink, maxWidth: 940, textShadow: travel ? '0 2px 30px rgba(6,40,58,0.35)' : undefined })}>{k.hero.headline}</span>
          <span style={body(k, 19, { color: travel ? 'rgba(255,255,255,0.9)' : c.muted, maxWidth: 580 })}>{k.hero.sub}</span>
          <KCard k={k} pad={10} style={{ width: 720, display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, textAlign: 'left' }}>
            {travel ? (
              <>
                {[
                  ['Where', k.hero.card.meta],
                  ['When', 'Jun 12 – 19'],
                  ['Who', '2 guests'],
                ].map(([a, b], i) => (
                  <span key={a} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '6px 14px', borderLeft: i ? `1px solid rgba(6,40,58,0.12)` : undefined }}>
                    <span style={body(k, 12, { color: c.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' })}>{a}</span>
                    <span style={body(k, 15.5, { color: c.ink, fontWeight: 600 })}>{b}</span>
                  </span>
                ))}
                <KButton k={k} size="lg" icon={<Search size={18} />}>
                  {k.hero.cta}
                </KButton>
              </>
            ) : (
              <>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, padding: '8px 10px' }}>
                  <span style={body(k, 17, { color: c.ink })}>{k.hero.card.title}</span>
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ width: 32, height: 32, borderRadius: 16, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', color: c.muted }}>
                      <Paperclip size={15} />
                    </span>
                    <KBadge k={k}>
                      <Sparkles size={12} /> {k.hero.card.meta}
                    </KBadge>
                    <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center', color: c.muted }}>
                      <Mic size={17} />
                      <span style={{ width: 38, height: 38, borderRadius: 19, background: c.primary, color: '#fff', display: 'grid', placeItems: 'center' }}>
                        <ArrowRight size={17} />
                      </span>
                    </span>
                  </span>
                </span>
              </>
            )}
          </KCard>
          <span style={{ display: 'flex', gap: 48, marginTop: 'auto', marginBottom: 48, ...(travel ? { padding: '14px 28px', borderRadius: 999, background: 'rgba(6,40,58,0.55)', backdropFilter: 'blur(12px)' } : {}) }}>
            {k.hero.stats.map(([v, l]) => (
              <span key={l} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={display(k, 30, { color: travel ? '#fff' : c.ink, textTransform: 'none' })}>{v}</span>
                <span style={body(k, 13.5, { color: travel ? 'rgba(255,255,255,0.8)' : c.muted })}>{l}</span>
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

/** A full 1280×800 landing page drawn entirely from the kit's tokens. */
export function KitHero({ kit }: { kit: Kit }) {
  const L = { wordmark: Wordmark, glowdash: GlowDash, editorial: Editorial, bento: Bento, split: Split, aurora: Aurora }[kit.hero.layout];
  return (
    <div data-m-root style={{ width: HERO_W, height: HERO_H, overflow: 'hidden', position: 'relative', fontFamily: `'${kit.fonts.body.family}', system-ui`, color: kit.colors.ink }}>
      <L k={kit} />
    </div>
  );
}
