/**
 * The taste as a system sheet (1280 × 800): type scale, colour roles, buttons, inputs, badges,
 * cards and the wow move, all drawn from the kit. Shown in Taste and exported to the Board.
 */
import type { CSSProperties } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Kit } from '../styles/kits';
import { KBadge, KButton, KCard, KInput } from '../styles/KitHero';
import type { TasteReading } from './types';

const disp = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontStyle: k.fonts.display.italic ? 'italic' : undefined,
  textTransform: k.fonts.display.upper ? 'uppercase' : undefined,
  fontSize: size,
  lineHeight: 1.04,
  margin: 0,
  ...extra,
});
const txt = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({ fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`, fontWeight: k.fonts.body.weight, fontSize: size, lineHeight: 1.45, margin: 0, ...extra });

const ROLES: [keyof Kit['colors'], string][] = [
  ['bg', 'Background'],
  ['surface', 'Surface'],
  ['ink', 'Ink'],
  ['muted', 'Muted'],
  ['primary', 'Primary'],
  ['accent', 'Accent'],
  ['glow', 'Glow'],
  ['success', 'Success'],
];

/** black or white, whichever reads better on a solid hex colour */
export function onColour(hex: string) {
  const m = hex.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return '#111111';
  const n = parseInt(m[1], 16);
  const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? '#111111' : '#FFFFFF';
}

export function Specimen({ k, r }: { k: Kit; r: TasteReading }) {
  const c = k.colors;
  const onAccent = onColour(c.accent);
  const big = Math.min(112, Math.round(16 * r.type.scale));
  const label: CSSProperties = txt(k, 12, { fontWeight: 650, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.muted });
  return (
    <div style={{ width: 1280, height: 800, background: c.bg, color: c.ink, display: 'flex', gap: 48, padding: 56, boxSizing: 'border-box', overflow: 'hidden' }}>
      {/* left: voice */}
      <div style={{ width: 560, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={label}>{k.name} · taste</span>
          <h1 style={disp(k, big, { color: c.ink })}>{k.hero.brand || 'Aa'}</h1>
          <p style={txt(k, 17, { color: c.muted, maxWidth: 520 })}>{r.summary}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={label}>Type</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <span style={disp(k, 48)}>Display</span>
            <span style={txt(k, 14, { color: c.muted })}>
              {k.fonts.display.family} · {k.fonts.display.weight}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <span style={disp(k, 28)}>Section title</span>
            <span style={txt(k, 14, { color: c.muted })}>28</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <span style={txt(k, 17)}>Body copy reads at a calm, generous size.</span>
            <span style={txt(k, 14, { color: c.muted })}>
              {k.fonts.body.family} · 17
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={label}>Colour</span>
          <div style={{ display: 'flex', gap: 10 }}>
            {ROLES.map(([role, name]) => (
              <div key={role} style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 58 }}>
                <span style={{ height: 58, borderRadius: Math.min(k.radius.md, 14), background: c[role] as string, border: `1px solid ${c.border}` }} />
                <span style={txt(k, 11.5, { color: c.muted })}>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* right: components and the wow move */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <KButton k={k} icon={<ArrowRight size={17} />}>
            {k.hero.cta || 'Get started'}
          </KButton>
          <KButton k={k} kind="secondary">
            {k.hero.cta2 || 'Learn more'}
          </KButton>
          <KBadge k={k}>New</KBadge>
          <KBadge k={k} tone="success">
            Live
          </KBadge>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <KInput k={k} label="Email" placeholder="you@example.com" />
          <KInput k={k} label="Name" value="Kapil" />
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={txt(k, 13, { color: c.muted })}>{k.hero.card.meta}</span>
            <span style={disp(k, 26)}>{k.hero.card.title}</span>
            <span style={txt(k, 15, { color: c.muted })}>{k.hero.card.body}</span>
          </KCard>
          <KCard k={k} style={{ width: 200, display: 'flex', flexDirection: 'column', gap: 4, background: c.primary, border: 'none' }}>
            <span style={disp(k, 44, { color: c.onPrimary })}>{k.hero.stats[0]?.[0] ?? '4.9'}</span>
            <span style={txt(k, 14, { color: c.onPrimary, opacity: 0.85 })}>{k.hero.stats[0]?.[1] ?? 'Rating'}</span>
          </KCard>
        </div>
        <div style={{ flex: 1, borderRadius: k.radius.lg, background: c.accent, padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
          <span style={{ ...txt(k, 12, { fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: onAccent }), display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={15} /> The wow move
          </span>
          <span style={disp(k, 30, { color: onAccent, maxWidth: 560 })}>{r.wow.move}</span>
        </div>
      </div>
    </div>
  );
}
