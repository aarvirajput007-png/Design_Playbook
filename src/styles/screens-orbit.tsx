/**
 * Orbit kit screens: the Atlas team shipping "Realtime sync" — the board where ORB-214 lands,
 * the pricing page that sells the feature, the changelog where v2.6 announces it, and the
 * workspace onboarding a new team walks through. Every surface is 1280×800, drawn only from
 * the kit's tokens, flexbox + gap/padding (no margins), inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown, Circle, CircleDot, GitPullRequest, Inbox, Layers, Link2, Plus, Search, Sparkles, Zap } from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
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

/* ---------- shared cast: the Atlas team ---------- */

type Member = { ini: string; name: string; tint: string };
const TEAM = (k: Kit): Record<string, Member> => ({
  PN: { ini: 'PN', name: 'Priya Nair', tint: k.colors.primary },
  MW: { ini: 'MW', name: 'Marcus Webb', tint: k.colors.accent },
  JK: { ini: 'JK', name: 'Jonas Keller', tint: k.colors.success },
  MT: { ini: 'MT', name: 'Mei Tanaka', tint: k.colors.ink },
  AF: { ini: 'AF', name: 'Ana Flores', tint: k.colors.danger },
});

function Av({ k, who, size = 22 }: { k: Kit; who: Member; size?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: `color-mix(in srgb, ${who.tint} 18%, ${k.colors.surface})`, border: `1px solid color-mix(in srgb, ${who.tint} 36%, ${k.colors.border})`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
      <span style={body(k, size * 0.38, { color: `color-mix(in srgb, ${who.tint} 80%, ${k.colors.ink})`, fontWeight: 700, lineHeight: 1, letterSpacing: '0.02em' })}>{who.ini}</span>
    </span>
  );
}

/** Orbit logomark: a ring with a satellite dot. */
function Mark({ k, size = 26 }: { k: Kit; size?: number }) {
  const c = k.colors;
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="13" cy="13" r="6" fill={c.primary} />
      <circle cx="13" cy="13" r="10.6" stroke={`color-mix(in srgb, ${c.primary} 45%, ${c.border})`} strokeWidth="1.6" />
      <circle cx="22.2" cy="8" r="2.6" fill={c.accent} />
    </svg>
  );
}

/* ---------- shared chrome: marketing nav ---------- */

const NAV_GOTO: Record<string, string> = { Product: 'landing', Pricing: 'pricing', Customers: 'landing', Docs: 'changelog' };

function OrbitNav({ k, active }: { k: Kit; active?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: 64, padding: '0 40px', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
        <Mark k={k} />
        <span style={display(k, 21, { color: c.ink, letterSpacing: '-0.03em' })}>{k.hero.brand}</span>
      </span>
      <span style={{ display: 'flex', gap: 24, alignItems: 'center', height: '100%' }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'flex', alignItems: 'center', height: '100%', boxSizing: 'border-box', borderBottom: n === active ? `2px solid ${c.primary}` : '2px solid transparent', paddingTop: 2 }}>
            <span style={body(k, 14, { color: n === active ? c.ink : c.muted, fontWeight: n === active ? 650 : 500 })}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span data-goto="changelog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 11px', borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
        <Sparkles size={13} color={c.accent} />
        <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>v2.6 — Realtime sync</span>
      </span>
      <span data-goto="dashboard" style={body(k, 14, { color: c.ink, fontWeight: 600 })}>Log in</span>
      <span data-goto="onboarding" style={{ display: 'inline-flex' }}>
        <KButton k={k} size="sm">{k.hero.cta}</KButton>
      </span>
    </div>
  );
}

/* ---------- small shared bits ---------- */

function Tag({ k, text, tone }: { k: Kit; text: string; tone: 'feature' | 'fix' | 'improved' | 'neutral' }) {
  const c = k.colors;
  const col = tone === 'feature' ? c.primary : tone === 'fix' ? c.danger : tone === 'improved' ? c.success : c.muted;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 8px', borderRadius: 999, background: `color-mix(in srgb, ${col} 12%, transparent)` }}>
      <span style={body(k, 10.5, { color: `color-mix(in srgb, ${col} 85%, ${c.ink})`, fontWeight: 700, letterSpacing: '0.05em', lineHeight: 1 })}>{text.toUpperCase()}</span>
    </span>
  );
}

/** Priority glyph: urgent / high / medium / low bars. */
function Prio({ k, level }: { k: Kit; level: 0 | 1 | 2 | 3 }) {
  const c = k.colors;
  if (level === 0)
    return (
      <span style={{ width: 14, height: 14, borderRadius: 3.5, background: c.accent, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        <span style={{ color: c.onPrimary, fontSize: 10, fontWeight: 800, lineHeight: 1, fontFamily: 'system-ui' }}>!</span>
      </span>
    );
  return (
    <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 1.5, height: 12, flexShrink: 0 }}>
      {[5, 8, 11].map((h, i) => (
        <span key={h} style={{ width: 3, height: h, borderRadius: 1, background: i < 4 - level ? c.muted : c.border }} />
      ))}
    </span>
  );
}

/* ======================================================================== */
/* 1 · DASHBOARD — Atlas workspace, Realtime sync board                     */
/* ======================================================================== */

interface Issue { id: string; title: string; who: string; prio: 0 | 1 | 2 | 3; label?: [string, 'feature' | 'fix' | 'improved' | 'neutral']; pr?: boolean }
interface Col { name: string; dot: string; issues: Issue[] }

const BOARD = (k: Kit): Col[] => [
  {
    name: 'Todo', dot: k.colors.muted, issues: [
      { id: 'ORB-226', title: 'Sync settings page in workspace admin', who: 'AF', prio: 2, label: ['Feature', 'feature'] },
      { id: 'ORB-228', title: 'Rate-limit presence broadcasts per room', who: 'JK', prio: 2, label: ['Infra', 'neutral'] },
      { id: 'ORB-231', title: 'Empty state while a device is offline', who: 'MT', prio: 3, label: ['Design', 'neutral'] },
      { id: 'ORB-233', title: 'Help-center doc: how conflicts resolve', who: 'AF', prio: 3, label: ['Docs', 'neutral'] },
    ],
  },
  {
    name: 'In progress', dot: k.colors.accent, issues: [
      { id: 'ORB-214', title: 'Conflict-free merges for offline edits', who: 'PN', prio: 0, label: ['Feature', 'feature'], pr: true },
      { id: 'ORB-221', title: 'Live presence cursors in board view', who: 'MW', prio: 1, label: ['Feature', 'feature'] },
      { id: 'ORB-224', title: 'WebSocket reconnect with jittered backoff', who: 'JK', prio: 2, label: ['Infra', 'neutral'], pr: true },
    ],
  },
  {
    name: 'In review', dot: k.colors.primary, issues: [
      { id: 'ORB-209', title: 'CRDT garbage-collection pass every 500 ops', who: 'PN', prio: 1, label: ['Infra', 'neutral'], pr: true },
      { id: 'ORB-218', title: 'Sync status pill in the toolbar', who: 'MT', prio: 2, label: ['Design', 'neutral'], pr: true },
      { id: 'ORB-211', title: 'Replay queue for events missed offline', who: 'MW', prio: 1, label: ['Infra', 'neutral'], pr: true },
    ],
  },
  {
    name: 'Done', dot: k.colors.success, issues: [
      { id: 'ORB-207', title: 'Sync health metrics to the ops dashboard', who: 'JK', prio: 2, label: ['Infra', 'neutral'] },
      { id: 'ORB-203', title: 'Session handoff between open tabs', who: 'MW', prio: 1, label: ['Feature', 'feature'] },
      { id: 'ORB-198', title: 'Delta encoding for issue update payloads', who: 'PN', prio: 1, label: ['Fix', 'fix'] },
      { id: 'ORB-195', title: 'Flag rollout to 10% of workspaces', who: 'AF', prio: 2, label: ['Infra', 'neutral'] },
    ],
  },
];

function IssueCard({ k, it }: { k: Kit; it: Issue }) {
  const c = k.colors;
  const team = TEAM(k);
  return (
    <div data-goto="dashboard" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 12px', borderRadius: k.radius.sm + 2, background: c.surface, border: `1px solid ${c.border}`, boxShadow: '0 1px 2px rgba(13,15,18,0.05)' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <Prio k={k} level={it.prio} />
        <span style={num(k, 11.5, { color: c.muted, fontWeight: 600, letterSpacing: '0.02em' })}>{it.id}</span>
        <span style={{ flex: 1 }} />
        {it.pr && <GitPullRequest size={12.5} color={c.muted} />}
        <Av k={k} who={team[it.who]} size={20} />
      </span>
      <span style={body(k, 13, { color: c.ink, fontWeight: 550, lineHeight: 1.32 })}>{it.title}</span>
      {it.label && (
        <span style={{ display: 'flex' }}>
          <Tag k={k} text={it.label[0]} tone={it.label[1]} />
        </span>
      )}
    </div>
  );
}

const SIDE_PROJECTS: [string, string, boolean][] = [
  ['Realtime sync', '68%', true],
  ['Mobile app', '41%', false],
  ['Design system', '87%', false],
  ['Billing revamp', '12%', false],
];

function DashboardScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const team = TEAM(k);
  const cols = BOARD(k);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex' }}>
      {/* sidebar */}
      <div style={{ width: 228, display: 'flex', flexDirection: 'column', gap: 14, padding: '14px 14px 16px', background: c.surface, borderRight: `1px solid ${c.border}`, flexShrink: 0, boxSizing: 'border-box' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <span data-goto="landing" style={{ display: 'inline-flex' }}>
            <Mark k={k} size={22} />
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 0, minWidth: 0, flex: 1 }}>
            <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>Atlas</span>
            <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.2 })}>atlas.orbit.app · Team plan</span>
          </span>
          <ChevronDown size={14} color={c.muted} />
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 10px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.raised }}>
          <Search size={13} color={c.muted} />
          <span style={body(k, 12.5, { color: c.muted })}>Search</span>
          <span style={{ flex: 1 }} />
          <span style={num(k, 10.5, { color: c.muted, fontWeight: 600 })}>⌘K</span>
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {([
            [Inbox, 'Inbox', '3'],
            [CircleDot, 'My issues', ''],
            [Layers, 'Cycles', ''],
          ] as [typeof Inbox, string, string][]).map(([I, label, badge]) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 9, height: 30, padding: '0 8px', borderRadius: k.radius.sm }}>
              <I size={14.5} color={c.muted} />
              <span style={body(k, 13, { color: c.ink, fontWeight: 500 })}>{label}</span>
              <span style={{ flex: 1 }} />
              {badge && (
                <span style={{ display: 'inline-flex', alignItems: 'center', height: 17, padding: '0 6px', borderRadius: 999, background: `color-mix(in srgb, ${c.primary} 14%, transparent)` }}>
                  <span style={num(k, 10.5, { color: c.primary, fontWeight: 700, lineHeight: 1 })}>{badge}</span>
                </span>
              )}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ padding: '0 8px 4px', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>PROJECTS</span>
          {SIDE_PROJECTS.map(([name, pct, on]) => (
            <span key={name} data-goto="dashboard" style={{ display: 'flex', alignItems: 'center', gap: 9, height: 30, padding: '0 8px', borderRadius: k.radius.sm, background: on ? `color-mix(in srgb, ${c.primary} 9%, transparent)` : 'transparent' }}>
              <Circle size={9} color={on ? c.primary : c.muted} fill={on ? c.primary : 'none'} />
              <span style={body(k, 13, { color: on ? c.ink : c.muted, fontWeight: on ? 650 : 500 })}>{name}</span>
              <span style={{ flex: 1 }} />
              <span style={num(k, 10.5, { color: c.muted })}>{pct}</span>
            </span>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        <div data-goto="changelog" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 12px', borderRadius: k.radius.sm + 2, background: c.glow, border: `1px solid ${c.border}` }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={12.5} color={c.primary} />
            <span style={body(k, 11.5, { color: c.ink, fontWeight: 700 })}>What's new · v2.6</span>
          </span>
          <span style={body(k, 11, { color: c.muted, lineHeight: 1.35 })}>Realtime sync is live for your workspace.</span>
        </div>
        <span data-goto="onboarding" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32, padding: '0 8px', borderRadius: k.radius.sm, border: `1px dashed ${c.border}` }}>
          <Plus size={13.5} color={c.muted} />
          <span style={body(k, 12.5, { color: c.muted, fontWeight: 550 })}>Invite teammates</span>
        </span>
      </div>
      {/* main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 56, padding: '0 24px', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Circle size={10} color={c.primary} fill={c.primary} />
            <span style={display(k, 17, { color: c.ink, letterSpacing: '-0.02em' })}>Realtime sync</span>
          </span>
          <KBadge k={k} tone="neutral">Cycle 24 · ends in 5 days</KBadge>
          <span style={{ display: 'flex' }}>
            {(['PN', 'MW', 'JK', 'MT'] as const).map((w, i) => (
              <span key={w} style={{ transform: i ? `translateX(${-6 * i}px)` : undefined, display: 'inline-flex' }}>
                <Av k={k} who={team[w]} size={24} />
              </span>
            ))}
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 11px', borderRadius: 999, background: `color-mix(in srgb, ${c.success} 12%, transparent)` }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: c.success }} />
            <span style={body(k, 11.5, { color: `color-mix(in srgb, ${c.success} 80%, ${c.ink})`, fontWeight: 650, lineHeight: 1 })}>Synced · 48 ms</span>
          </span>
          <span data-goto="onboarding" style={{ display: 'inline-flex' }}>
            <KButton k={k} kind="secondary" size="sm">Invite</KButton>
          </span>
          <span data-goto="dashboard" style={{ display: 'inline-flex' }}>
            <KButton k={k} size="sm" icon={<Plus size={14} />}>New issue</KButton>
          </span>
        </div>
        {/* toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 24px', borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
          {['Board', 'List', 'Timeline'].map((t, i) => (
            <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 11px', borderRadius: 999, background: i === 0 ? c.ink : 'transparent', border: `1px solid ${i === 0 ? c.ink : c.border}` }}>
              <span style={body(k, 12, { color: i === 0 ? c.surface : c.muted, fontWeight: 600, lineHeight: 1 })}>{t}</span>
            </span>
          ))}
          <span style={{ width: 1, height: 18, background: c.border }} />
          {['Assignee', 'Label', 'Priority'].map((t) => (
            <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 26, padding: '0 10px', borderRadius: 999, border: `1px dashed ${c.border}` }}>
              <Plus size={11} color={c.muted} />
              <span style={body(k, 12, { color: c.muted, fontWeight: 550, lineHeight: 1 })}>{t}</span>
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <span style={body(k, 12, { color: c.muted })}>14 issues · 38 of 56 pts done</span>
          <span style={{ width: 120, height: 5, borderRadius: 3, background: c.raised, border: `1px solid ${c.border}`, overflow: 'hidden' }}>
            <span style={{ display: 'block', width: '68%', height: '100%', background: c.primary }} />
          </span>
          <span style={num(k, 11.5, { color: c.ink, fontWeight: 650 })}>68%</span>
        </div>
        {/* board */}
        <div style={{ flex: 1, display: 'flex', gap: 14, padding: '16px 24px 18px', minHeight: 0 }}>
          {cols.map((col) => (
            <div key={col.name} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 2px' }}>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: col.dot }} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700 })}>{col.name}</span>
                <span style={num(k, 11.5, { color: c.muted })}>{col.issues.length}</span>
                <span style={{ flex: 1 }} />
                <Plus size={13} color={c.muted} />
              </span>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, borderRadius: k.radius.md, background: c.raised, padding: 8, minHeight: 0, border: `1px solid ${c.border}` }}>
                {col.issues.map((it) => (
                  <IssueCard key={it.id} k={k} it={it} />
                ))}
                {col.name === 'In progress' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 12px', borderRadius: k.radius.sm + 2, border: `1px dashed color-mix(in srgb, ${c.primary} 45%, ${c.border})`, background: `color-mix(in srgb, ${c.primary} 5%, transparent)` }}>
                    <Av k={k} who={team.MW} size={18} />
                    <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>Marcus is editing ORB-221…</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · PRICING                                                              */
/* ======================================================================== */

interface Tier { name: string; blurb: string; yr: string; mo: string; was?: string; save?: string; cta: string; goto: string; primary?: boolean; feats: string[] }

const TIERS: Tier[] = [
  {
    name: 'Free', blurb: 'For small teams trying Orbit out.', yr: '$0', mo: 'free forever', cta: 'Start free', goto: 'onboarding',
    feats: ['Up to 8 members', '2 active projects', '7-day version history', 'Community support'],
  },
  {
    name: 'Team', blurb: 'For teams that plan, build and ship weekly.', yr: '$8', mo: 'per member/mo, billed yearly', was: '$10', save: 'Save 20% — $96/yr per member', cta: 'Start free trial', goto: 'onboarding', primary: true,
    feats: ['Unlimited members & projects', 'Realtime sync & presence', 'Cycles and roadmaps', '1-year version history', 'Priority support'],
  },
  {
    name: 'Business', blurb: 'For companies with security and scale needs.', yr: '$14', mo: 'per member/mo, billed yearly', was: '$17.50', save: 'Save 20% — $168/yr per member', cta: 'Contact sales', goto: 'pricing',
    feats: ['Everything in Team', 'SSO & SCIM provisioning', 'Audit log & data residency', 'Unlimited version history', 'Dedicated success manager'],
  },
];

const MATRIX: [string, string, string, string][] = [
  ['Members', 'Up to 8', 'Unlimited', 'Unlimited'],
  ['Active projects', '2', 'Unlimited', 'Unlimited'],
  ['Realtime sync & presence', '—', '✓', '✓'],
  ['Version history', '7 days', '1 year', 'Unlimited'],
  ['SSO & SCIM', '—', '—', '✓'],
  ['Audit log', '—', '—', '✓'],
];

function PricingScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: `radial-gradient(55% 32% at 50% 0%, ${c.glow}, ${c.bg} 72%)`, display: 'flex', flexDirection: 'column' }}>
      <OrbitNav k={k} active="Pricing" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 56px 20px', minHeight: 0 }}>
        {/* header + toggle */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={display(k, 34, { color: c.ink, letterSpacing: '-0.035em' })}>Pricing that scales with your team</span>
            <span style={body(k, 14.5, { color: c.muted })}>Start free. Upgrade when the whole team moves in. Every paid plan includes realtime sync.</span>
          </div>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 4, borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 14px', borderRadius: 999 }}>
              <span style={body(k, 12.5, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Monthly</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 14px', borderRadius: 999, background: c.primary }}>
              <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>Yearly</span>
              <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1, opacity: 0.85 })}>−20%</span>
            </span>
          </span>
        </div>
        {/* tiers */}
        <div style={{ display: 'flex', gap: k.spacing.gap, flexShrink: 0 }}>
          {TIERS.map((t) => (
            <KCard key={t.name} k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, position: 'relative', ...(t.primary ? { border: `2px solid ${c.primary}`, boxShadow: `0 18px 40px -18px color-mix(in srgb, ${c.primary} 40%, transparent)` } : {}) }}>
              {t.primary && (
                <span style={{ position: 'absolute', top: -11, left: 18, display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 10px', borderRadius: 999, background: c.primary }}>
                  <span style={body(k, 10, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.07em', lineHeight: 1 })}>MOST POPULAR</span>
                </span>
              )}
              <span style={display(k, 18, { color: t.primary ? c.primary : c.ink })}>{t.name}</span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.4 })}>{t.blurb}</span>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
                <span style={body(k, 30, { color: c.ink, fontWeight: 750, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' })}>{t.yr}</span>
                {t.was && <span style={num(k, 12.5, { color: c.muted, textDecoration: 'line-through' })}>{t.was}</span>}
              </span>
              <span style={body(k, 11.5, { color: c.muted })}>{t.mo}</span>
              {t.save ? <span style={body(k, 11.5, { color: c.success, fontWeight: 650 })}>{t.save}</span> : <span style={body(k, 11.5, { color: 'transparent' })}>·</span>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
                {t.feats.map((f) => (
                  <span key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <span style={{ width: 15, height: 15, borderRadius: 8, background: `color-mix(in srgb, ${c.success} 14%, transparent)`, display: 'grid', placeItems: 'center', color: c.success, flexShrink: 0 }}>
                      <Check size={10} strokeWidth={3} />
                    </span>
                    <span style={body(k, 12, { color: c.ink, lineHeight: 1.3 })}>{f}</span>
                  </span>
                ))}
              </div>
              <span style={{ flex: 1 }} />
              <span data-goto={t.goto} style={{ display: 'flex' }}>
                <KButton k={k} kind={t.primary ? 'primary' : 'secondary'} size="sm" style={{ width: '100%' }}>{t.cta}</KButton>
              </span>
            </KCard>
          ))}
        </div>
        {/* matrix + FAQ */}
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
          <KCard k={k} pad={0} style={{ flex: 1.55, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 18px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
              <span style={{ flex: 1.6, ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>COMPARE PLANS</span>
              {['FREE', 'TEAM', 'BUSINESS'].map((h) => (
                <span key={h} style={{ flex: 1, textAlign: 'center', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>{h}</span>
              ))}
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {MATRIX.map(([f, a, b2, c2], i) => (
                <div key={f} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                  <span style={{ flex: 1.6, ...body(k, 12.5, { color: c.ink, fontWeight: 550 }) }}>{f}</span>
                  {[a, b2, c2].map((v, j) => (
                    <span key={j} style={{ flex: 1, textAlign: 'center', ...(v === '✓' ? { color: c.success } : {}), ...body(k, 12.5, { color: v === '✓' ? c.success : v === '—' ? c.muted : c.ink, fontWeight: v === '✓' ? 700 : 500 }) }}>{v}</span>
                  ))}
                </div>
              ))}
            </div>
          </KCard>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap - 4, minWidth: 0 }}>
            <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>Can we switch plans later?</span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.45 })}>Yes — upgrades apply instantly and downgrades at the end of the billing period. Yearly plans are prorated to the day.</span>
            </KCard>
            <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>What counts as a member?</span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.45 })}>Anyone who can edit issues. Guests with view-only access are free on every plan, including Free.</span>
            </KCard>
            <span data-goto="changelog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 4px' }}>
              <span style={body(k, 12, { color: c.primary, fontWeight: 650 })}>See what shipped in v2.6 — Realtime sync</span>
              <ArrowRight size={13} color={c.primary} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · CHANGELOG                                                            */
/* ======================================================================== */

/** Inline visual for v2.6: a synced issue card with two live cursors. */
function SyncVisual({ k }: { k: Kit }) {
  const c = k.colors;
  const team = TEAM(k);
  return (
    <div style={{ position: 'relative', flex: 1, borderRadius: k.radius.md, background: `linear-gradient(160deg, ${c.glow}, ${c.raised})`, border: `1px solid ${c.border}`, overflow: 'hidden', minHeight: 0 }}>
      <div style={{ position: 'absolute', left: 26, top: 24, width: 250, display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 14px', borderRadius: k.radius.sm + 2, background: c.surface, border: `1px solid ${c.border}`, boxShadow: k.shadow }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Prio k={k} level={0} />
          <span style={num(k, 11.5, { color: c.muted, fontWeight: 600 })}>ORB-214</span>
          <span style={{ flex: 1 }} />
          <Av k={k} who={team.PN} size={19} />
        </span>
        <span style={body(k, 13, { color: c.ink, fontWeight: 550, lineHeight: 1.3 })}>Conflict-free merges for offline edits</span>
        <span style={{ display: 'flex', gap: 6 }}>
          <Tag k={k} text="Feature" tone="feature" />
          <Tag k={k} text="Cycle 24" tone="neutral" />
        </span>
      </div>
      {/* cursors */}
      <div style={{ position: 'absolute', left: 298, top: 48, display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-start' }}>
        <svg width="14" height="16" viewBox="0 0 14 16" fill="none"><path d="M1 1 L13 7.5 L7.4 9 L5 15 Z" fill={c.accent} stroke={c.surface} strokeWidth="1" /></svg>
        <span style={{ display: 'inline-flex', alignItems: 'center', height: 18, padding: '0 7px', borderRadius: 999, background: c.accent }}>
          <span style={body(k, 10, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>Marcus</span>
        </span>
      </div>
      <div style={{ position: 'absolute', left: 88, top: 176, display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-start' }}>
        <svg width="14" height="16" viewBox="0 0 14 16" fill="none"><path d="M1 1 L13 7.5 L7.4 9 L5 15 Z" fill={c.primary} stroke={c.surface} strokeWidth="1" /></svg>
        <span style={{ display: 'inline-flex', alignItems: 'center', height: 18, padding: '0 7px', borderRadius: 999, background: c.primary }}>
          <span style={body(k, 10, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>Priya</span>
        </span>
      </div>
      <span style={{ position: 'absolute', right: 16, bottom: 14, display: 'inline-flex', alignItems: 'center', gap: 6, height: 24, padding: '0 10px', borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: c.success }} />
        <span style={body(k, 11, { color: c.ink, fontWeight: 650, lineHeight: 1 })}>Synced · 48 ms</span>
      </span>
    </div>
  );
}

interface Release { v: string; date: string; title: string; tags: ['feature' | 'fix' | 'improved', string][]; items: [string, 'feature' | 'fix' | 'improved'][] }

const OLDER: Release[] = [
  {
    v: 'v2.5', date: '24 Sep 2026', title: 'Faster boards, calmer keyboard', tags: [],
    items: [
      ['Board filters now evaluate 2.3× faster on workspaces with 10k+ issues', 'improved'],
      ['Command menu no longer traps focus after closing a dialog (ORB-187)', 'fix'],
      ['Duplicate webhook deliveries on issue transitions are de-duplicated', 'fix'],
    ],
  },
  {
    v: 'v2.4', date: '27 Aug 2026', title: 'Cycle analytics & CSV import', tags: [],
    items: [
      ['Cycle analytics: scope change, burn-up and carry-over per cycle', 'feature'],
      ['Import issues from CSV with assignee and label mapping', 'feature'],
      ['Due dates now respect the workspace timezone, not the browser’s', 'fix'],
    ],
  },
];

function ChangelogScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <OrbitNav k={k} active="Docs" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, padding: '22px 72px 22px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={display(k, 32, { color: c.ink, letterSpacing: '-0.035em' })}>Changelog</span>
            <span style={body(k, 14, { color: c.muted })}>Everything the Orbit team ships, every few weeks.</span>
          </div>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 38, width: 280, padding: '0 13px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface }}>
            <span style={body(k, 13, { color: c.muted })}>you@company.com</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12.5, { color: c.primary, fontWeight: 650 })}>Subscribe</span>
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
          {/* v2.6 highlighted */}
          <div style={{ flex: 1.75, display: 'flex', gap: 20, minHeight: 0 }}>
            <div style={{ width: 128, display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0, paddingTop: 4 }}>
              <span data-goto="changelog" style={{ display: 'inline-flex', alignItems: 'center', alignSelf: 'flex-start', height: 24, padding: '0 10px', borderRadius: 999, background: c.primary }}>
                <span style={num(k, 12, { color: c.onPrimary, fontWeight: 750, lineHeight: 1 })}>v2.6</span>
              </span>
              <span style={body(k, 12, { color: c.muted })}>22 Oct 2026</span>
              <span style={body(k, 11, { color: c.muted })}>Latest release</span>
            </div>
            <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', gap: 22, minWidth: 0, border: `1.5px solid color-mix(in srgb, ${c.primary} 38%, ${c.border})`, boxShadow: `0 18px 44px -20px color-mix(in srgb, ${c.primary} 38%, transparent)` }}>
              <div style={{ flex: 1.1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                <span style={{ display: 'flex', gap: 6 }}>
                  <Tag k={k} text="Feature" tone="feature" />
                  <Tag k={k} text="Highlight" tone="improved" />
                </span>
                <span style={display(k, 21, { color: c.ink, letterSpacing: '-0.03em', lineHeight: 1.15 })}>Realtime sync is here</span>
                <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.45 })}>Edits land on every open board in under 50 ms. Offline changes merge conflict-free when you reconnect, and presence cursors show who is where — built by the Atlas team over cycles 22–24.</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {['Conflict-free offline merges (CRDT under the hood)', 'Live presence cursors on boards and documents', 'Sync status pill with per-device health'].map((t) => (
                    <span key={t} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <Zap size={12} color={c.primary} style={{ flexShrink: 0, position: 'relative', top: 2 }} />
                      <span style={body(k, 12, { color: c.ink, lineHeight: 1.35 })}>{t}</span>
                    </span>
                  ))}
                </div>
                <span style={{ flex: 1 }} />
                <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span data-goto="onboarding" style={{ display: 'inline-flex' }}>
                    <KButton k={k} size="sm" icon={<ArrowRight size={14} />}>Try it in your workspace</KButton>
                  </span>
                  <span data-goto="dashboard" style={body(k, 12.5, { color: c.primary, fontWeight: 650 })}>Open Orbit</span>
                </span>
              </div>
              <SyncVisual k={k} />
            </KCard>
          </div>
          {/* older releases */}
          {OLDER.map((r) => (
            <div key={r.v} style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
              <div style={{ width: 128, display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0, paddingTop: 4 }}>
                <span data-goto="changelog" style={{ display: 'inline-flex', alignItems: 'center', alignSelf: 'flex-start', height: 24, padding: '0 10px', borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
                  <span style={num(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{r.v}</span>
                </span>
                <span style={body(k, 12, { color: c.muted })}>{r.date}</span>
              </div>
              <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                <span style={body(k, 15, { color: c.ink, fontWeight: 700 })}>{r.title}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {r.items.map(([t, tone]) => (
                    <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <Tag k={k} text={tone === 'feature' ? 'Feature' : tone === 'fix' ? 'Fix' : 'Improved'} tone={tone} />
                      <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.35 })}>{t}</span>
                    </span>
                  ))}
                </div>
                <span style={{ flex: 1 }} />
                <span data-goto="changelog" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={body(k, 11.5, { color: c.primary, fontWeight: 650 })}>Full release notes</span>
                  <ArrowRight size={12} color={c.primary} />
                </span>
              </KCard>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · ONBOARDING — new workspace setup                                     */
/* ======================================================================== */

const INTEGRATIONS: [string, string, boolean][] = [
  ['GitHub', 'PRs close linked issues on merge', true],
  ['Slack', 'Issue updates in #atlas-eng', true],
  ['Figma', 'Live embeds on issues', false],
  ['Notion', 'Sync specs both ways', false],
  ['Sentry', 'Errors become issues', false],
  ['Zapier', '6,000+ apps via zaps', false],
];

const INVITES: [string, string, string][] = [
  ['PN', 'priya@atlas.dev', 'Admin'],
  ['MW', 'marcus@atlas.dev', 'Member'],
  ['JK', 'jonas@atlas.dev', 'Member'],
];

function Step({ k, n, label, state }: { k: Kit; n: number; label: string; state: 'done' | 'active' | 'next' }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
      <span style={{ width: 26, height: 26, borderRadius: 13, background: state === 'done' ? c.success : state === 'active' ? c.primary : c.raised, border: state === 'next' ? `1px solid ${c.border}` : '1px solid transparent', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        {state === 'done' ? <Check size={13} color={c.onPrimary} strokeWidth={3} /> : <span style={num(k, 12.5, { color: state === 'active' ? c.onPrimary : c.muted, fontWeight: 700, lineHeight: 1 })}>{n}</span>}
      </span>
      <span style={body(k, 13, { color: state === 'next' ? c.muted : c.ink, fontWeight: state === 'active' ? 700 : 550 })}>{label}</span>
    </span>
  );
}

function OnboardingScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const team = TEAM(k);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: `radial-gradient(60% 40% at 50% 0%, ${c.glow}, ${c.bg} 70%)`, display: 'flex', flexDirection: 'column' }}>
      {/* minimal nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 64, padding: '0 40px', flexShrink: 0 }}>
        <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
          <Mark k={k} />
          <span style={display(k, 21, { color: c.ink, letterSpacing: '-0.03em' })}>{k.hero.brand}</span>
        </span>
        <span style={{ flex: 1 }} />
        <span style={body(k, 12.5, { color: c.muted })}>Setting up <span style={{ fontWeight: 700, color: c.ink }}>atlas.orbit.app</span></span>
        <span data-goto="pricing" style={body(k, 12.5, { color: c.primary, fontWeight: 650 })}>Compare plans</span>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '6px 120px 26px', minHeight: 0 }}>
        {/* steps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Step k={k} n={1} label="Create workspace" state="done" />
          <span style={{ width: 52, height: 2, borderRadius: 1, background: c.success }} />
          <Step k={k} n={2} label="Invite your team" state="active" />
          <span style={{ width: 52, height: 2, borderRadius: 1, background: c.border }} />
          <Step k={k} n={3} label="Connect your tools" state="next" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
          <span style={display(k, 30, { color: c.ink, letterSpacing: '-0.035em' })}>Bring the Atlas team in</span>
          <span style={body(k, 14, { color: c.muted })}>Teammates see the Realtime sync board the moment they join — no setup on their side.</span>
        </div>
        {/* two cards */}
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap + 4, minHeight: 0, width: '100%' }}>
          <KCard k={k} pad={20} style={{ flex: 1.1, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={body(k, 13.5, { color: c.ink, fontWeight: 700 })}>Invite teammates</span>
              <span style={{ flex: 1 }} />
              <KBadge k={k} tone="neutral">3 of 8 free seats</KBadge>
            </span>
            {INVITES.map(([w, mail, role]) => (
              <span key={mail} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 42, padding: '0 12px', borderRadius: k.radius.sm + 2, border: `1px solid ${c.border}`, background: c.raised }}>
                <Av k={k} who={team[w]} size={24} />
                <span style={body(k, 13, { color: c.ink, fontWeight: 550 })}>{mail}</span>
                <span style={{ flex: 1 }} />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 24, padding: '0 9px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.surface }}>
                  <span style={body(k, 11.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>{role}</span>
                  <ChevronDown size={11} color={c.muted} />
                </span>
              </span>
            ))}
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', borderRadius: k.radius.sm + 2, border: `1px dashed ${c.border}` }}>
              <Plus size={14} color={c.muted} />
              <span style={body(k, 13, { color: c.muted })}>teammate@atlas.dev</span>
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 12px', borderRadius: k.radius.sm + 2, background: c.raised }}>
              <span style={body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' })}>SUGGESTED FROM YOUR GITHUB ORG</span>
              {([['MT', 'mei@atlas.dev', '41 commits on atlas/sync'], ['AF', 'ana@atlas.dev', '12 reviews this month']] as [string, string, string][]).map(([w, mail, hint]) => (
                <span key={mail} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Av k={k} who={team[w]} size={22} />
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 0, minWidth: 0, flex: 1 }}>
                    <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1.25 })}>{mail}</span>
                    <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.25 })}>{hint}</span>
                  </span>
                  <span style={body(k, 12, { color: c.primary, fontWeight: 650 })}>Add</span>
                </span>
              ))}
            </div>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
              <Link2 size={14} color={c.primary} />
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 550 })}>orbit.app/join/atlas-x7f2</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 12.5, { color: c.primary, fontWeight: 650 })}>Copy invite link</span>
            </span>
          </KCard>
          <KCard k={k} pad={20} style={{ flex: 1.35, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={body(k, 13.5, { color: c.ink, fontWeight: 700 })}>Connect your tools</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11.5, { color: c.muted })}>2 connected</span>
            </span>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr 1fr', gap: 10, minHeight: 0 }}>
              {INTEGRATIONS.map(([name, desc, on]) => (
                <span key={name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', borderRadius: k.radius.sm + 2, border: `1px solid ${on ? `color-mix(in srgb, ${c.success} 40%, ${c.border})` : c.border}`, background: on ? `color-mix(in srgb, ${c.success} 5%, ${c.surface})` : c.surface, minWidth: 0 }}>
                  <span style={{ width: 30, height: 30, borderRadius: k.radius.sm, background: c.raised, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <span style={body(k, 13, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>{name[0]}</span>
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0, flex: 1 }}>
                    <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{name}</span>
                    <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{desc}</span>
                  </span>
                  {on ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                      <Check size={12} color={c.success} strokeWidth={3} />
                      <span style={body(k, 11, { color: c.success, fontWeight: 700 })}>On</span>
                    </span>
                  ) : (
                    <span style={body(k, 11.5, { color: c.primary, fontWeight: 650, flexShrink: 0 })}>Connect</span>
                  )}
                </span>
              ))}
            </div>
          </KCard>
        </div>
        {/* footer actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%' }}>
          <span data-goto="dashboard" style={body(k, 13, { color: c.muted, fontWeight: 550 })}>Skip for now</span>
          <span style={{ flex: 1 }} />
          <span style={body(k, 12, { color: c.muted })}>Invites send when you finish</span>
          <span data-goto="dashboard" style={{ display: 'inline-flex' }}>
            <KButton k={k} icon={<ArrowRight size={16} />}>Create workspace</KButton>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const ORBIT_SCREENS: KitScreenDef[] = [
  { id: 'dashboard', name: 'Dashboard', C: DashboardScreen },
  { id: 'pricing', name: 'Pricing', C: PricingScreen },
  { id: 'changelog', name: 'Changelog', C: ChangelogScreen },
  { id: 'onboarding', name: 'Onboarding', C: OnboardingScreen },
];
