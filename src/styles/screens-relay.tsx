/**
 * Terminal Dev (Relay) kit screens: one afternoon on northwind/atlas-web, Mon 2 Nov 2026, 14:32 UTC.
 * Maya Chen merged 7c2d81f ("checkout: load Stripe customer from session") at 14:14; deploy #4826's
 * 5% canary hit 10 × 500 on POST /api/checkout (10 of 238 requests = 4.2%, over the 1% abort
 * threshold), so Relay aborted it at 14:15:12 and production stayed on #4825 (e5b0a34). Deploys
 * shows the failure and the fix (#4827, a41e9c7) building live; Logs is the same 500 with its
 * stack trace; Docs explains the canary block in relay.json that caught it; Pricing bills the
 * Northwind team for October. Every surface is 1280×800, drawn only from the kit's tokens,
 * flexbox + gap/padding (no margins), inline styles, code and numbers in the kit mono.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, CircleCheck, Clock, Copy, ExternalLink, GitBranch, GitCommitHorizontal, Globe, Info, LoaderCircle, Pause, RotateCcw, Search, Terminal, TriangleAlert, X, Zap } from 'lucide-react';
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
const mono = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.mono ?? k.fonts.body.family}', ui-monospace, monospace`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  fontFeatureSettings: '"tnum" 1, "zero" 1',
  lineHeight: 1.5,
  whiteSpace: 'pre',
  ...extra,
});
/** Tinted fill from a token. */
const tint = (col: string, pct: number) => `color-mix(in srgb, ${col} ${pct}%, transparent)`;

/* ---------- the storyline's shared facts ---------- */

const TEAM = 'northwind';
const PROJECT = 'atlas-web';
const PROD_DOMAIN = 'atlas.northwind.dev';
const FAILED = { n: 4826, sha: '7c2d81f', branch: 'main', at: '14:14', abortedAt: '14:15:12' };
const FIX = { n: 4827, sha: 'a41e9c7', branch: 'fix/guest-checkout-null' };
const PROD = { n: 4825, sha: 'e5b0a34' };
// Canary: 5% of traffic for 72s → 238 requests, 10 × 500 = 4.2% (abort threshold 1%).

type Who = 'MC' | 'JR' | 'PS';
const PEOPLE: Record<Who, string> = { MC: 'Maya Chen', JR: 'Jonas Reyes', PS: 'Priya Shah' };
const WHO_TINT = (k: Kit, w: Who) => (w === 'MC' ? k.colors.primary : w === 'JR' ? k.colors.accent : k.colors.muted);

function Av({ k, who, size = 20 }: { k: Kit; who: Who; size?: number }) {
  const t = WHO_TINT(k, who);
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: `color-mix(in srgb, ${t} 20%, ${k.colors.raised})`, border: `1px solid ${tint(t, 40)}`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
      <span style={body(k, size * 0.4, { color: `color-mix(in srgb, ${t} 75%, ${k.colors.ink})`, fontWeight: 700, lineHeight: 1 })}>{who}</span>
    </span>
  );
}

type Status = 'ready' | 'building' | 'failed';
const STATUS_COL = (k: Kit, s: Status) => (s === 'ready' ? k.colors.success : s === 'failed' ? k.colors.danger : k.colors.accent);

function StatusDot({ k, s, size = 8 }: { k: Kit; s: Status; size?: number }) {
  const col = STATUS_COL(k, s);
  return <span style={{ width: size, height: size, borderRadius: size / 2, background: col, boxShadow: `0 0 0 3px ${tint(col, 18)}`, flexShrink: 0 }} />;
}

function Label({ k, children }: { k: Kit; children: ReactNode }) {
  return <span style={body(k, 10.5, { color: k.colors.muted, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1 })}>{children}</span>;
}

/** Small mono chip, e.g. a SHA or region. */
function Chip({ k, children, col, goto }: { k: Kit; children: ReactNode; col?: string; goto?: string }) {
  const c = k.colors;
  return (
    <span data-goto={goto} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 20, padding: '0 7px', borderRadius: k.radius.sm - 2, background: col ? tint(col, 12) : c.raised, border: `1px solid ${col ? tint(col, 28) : c.border}`, flexShrink: 0 }}>
      <span style={mono(k, 11, { color: col ?? c.ink, lineHeight: 1 })}>{children}</span>
    </span>
  );
}

/** Select-looking control. */
function Select({ k, label, value, mono: isMono, w }: { k: Kit; label?: string; value: string; mono?: boolean; w?: number }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 10px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, width: w, boxSizing: 'border-box', flexShrink: 0 }}>
      {label && <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>{label}</span>}
      <span style={isMono ? mono(k, 12, { color: c.ink, lineHeight: 1 }) : body(k, 12.5, { color: c.ink, fontWeight: 500, lineHeight: 1 })}>{value}</span>
      <span style={{ flex: 1 }} />
      <ChevronDown size={13} color={c.muted} />
    </span>
  );
}

/* ---------- shared chrome: Relay top bar + project tabs ---------- */

const NAV_GOTO: Record<string, string> = { Docs: 'docs', Pricing: 'pricing' };
const TABS: [string, string | undefined][] = [
  ['Deploys', 'deploys'],
  ['Logs', 'logs'],
  ['Analytics', undefined],
  ['Domains', undefined],
  ['Environment', undefined],
  ['Settings', undefined],
];

function Logo({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, flexShrink: 0 }}>
      <span style={{ width: 26, height: 26, borderRadius: 7, background: `linear-gradient(135deg, ${c.primary}, ${c.glow})`, display: 'grid', placeItems: 'center', color: c.onPrimary }}>
        <Zap size={14} fill="currentColor" />
      </span>
      <span style={display(k, 16, { color: c.ink, letterSpacing: '-0.01em' })}>{k.hero.brand}</span>
    </span>
  );
}

function TopBar({ k, active, project }: { k: Kit; active?: string; project: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 52, padding: '0 24px', borderBottom: project ? 'none' : `1px solid ${c.border}`, background: c.bg, flexShrink: 0 }}>
      <Logo k={k} />
      <span style={mono(k, 16, { color: c.border, lineHeight: 1 })}>/</span>
      <span data-goto="deploys" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
        <span style={{ width: 18, height: 18, borderRadius: 5, background: c.raised, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center' }}>
          <span style={body(k, 9.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>N</span>
        </span>
        <span style={body(k, 13, { color: c.ink, fontWeight: 500, lineHeight: 1 })}>{TEAM}</span>
        <KBadge k={k} tone="neutral">
          <span style={{ fontSize: 10.5 }}>Pro</span>
        </KBadge>
      </span>
      {project && (
        <>
          <span style={mono(k, 16, { color: c.border, lineHeight: 1 })}>/</span>
          <span data-goto="deploys" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={mono(k, 13, { color: c.ink, fontWeight: 500, lineHeight: 1 })}>{PROJECT}</span>
            <ChevronDown size={13} color={c.muted} />
          </span>
        </>
      )}
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, width: 200, padding: '0 10px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, boxSizing: 'border-box' }}>
        <Search size={13} color={c.muted} />
        <span style={body(k, 12.5, { color: c.muted, lineHeight: 1, flex: 1 })}>Search…</span>
        <span style={mono(k, 10.5, { color: c.muted, lineHeight: 1, padding: '3px 5px', borderRadius: 4, border: `1px solid ${c.border}` })}>⌘K</span>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 10px', borderRadius: k.radius.button, background: n === active ? c.raised : 'transparent' }}>
            <span style={body(k, 13, { color: n === active ? c.ink : c.muted, fontWeight: 500, lineHeight: 1 })}>{n}</span>
          </span>
        ))}
      </span>
      <Av k={k} who="MC" size={28} />
    </div>
  );
}

function ProjectTabs({ k, active }: { k: Kit; active: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 4, height: 40, padding: '0 16px', borderBottom: `1px solid ${c.border}`, background: c.bg, flexShrink: 0 }}>
      {TABS.map(([t, goto]) => (
        <span key={t} data-goto={goto} style={{ display: 'flex', alignItems: 'center', padding: '0 10px', boxSizing: 'border-box', borderBottom: `2px solid ${t === active ? c.ink : 'transparent'}`, paddingTop: 2 }}>
          <span style={body(k, 13, { color: t === active ? c.ink : c.muted, fontWeight: 500, lineHeight: 1 })}>{t}</span>
        </span>
      ))}
    </div>
  );
}

function Shell({ k, active, tab, children, pad = '20px 24px' }: { k: Kit; active?: string; tab?: string; children: ReactNode; pad?: string | number }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <TopBar k={k} active={active} project={!!tab} />
      {tab && <ProjectTabs k={k} active={tab} />}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, padding: pad, gap: 16 }}>{children}</div>
    </div>
  );
}

/* ---------- code rendering ---------- */

type Seg = [string, string?]; // text, colour
type Line = Seg[];

function Code({ k, lines, title, lang, size = 12, numbered, hl, grow }: { k: Kit; lines: Line[]; title?: string; lang?: string; size?: number; numbered?: number; hl?: number; grow?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.bg, overflow: 'hidden', flex: grow ? 1 : undefined, minHeight: 0 }}>
      {title && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32, padding: '0 12px', borderBottom: `1px solid ${c.border}`, background: c.surface, flexShrink: 0 }}>
          {lang === 'sh' ? <Terminal size={12} color={c.muted} /> : <span style={mono(k, 10.5, { color: c.accent, lineHeight: 1 })}>{'{}'}</span>}
          <span style={mono(k, 11.5, { color: c.muted, lineHeight: 1 })}>{title}</span>
          <span style={{ flex: 1 }} />
          <Copy size={12} color={c.muted} />
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', padding: '9px 0' }}>
        {lines.map((ln, i) => {
          const no = numbered !== undefined ? numbered + i : undefined;
          const isHl = no !== undefined && no === hl;
          return (
            <div key={i} style={{ display: 'flex', gap: 14, padding: '0 14px', background: isHl ? tint(c.danger, 12) : undefined, boxShadow: isHl ? `inset 2px 0 0 ${c.danger}` : undefined }}>
              {no !== undefined && <span style={mono(k, size, { color: isHl ? c.danger : tint(c.muted, 60), width: 22, textAlign: 'right', flexShrink: 0 })}>{no}</span>}
              <span style={mono(k, size, { color: c.ink })}>
                {ln.length === 0 ? ' ' : ln.map(([t, col], j) => (
                  <span key={j} style={{ color: col }}>
                    {t}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 1 · DEPLOYS — project dashboard                                          */
/* ======================================================================== */

interface Dep { n: number; sha: string; msg: string; branch: string; who: Who; s: Status; dur: string; age: string; env: string }
const DEPLOYS: Dep[] = [
  { n: FIX.n, sha: FIX.sha, msg: 'fix(checkout): guard null customer on guest checkout', branch: FIX.branch, who: 'MC', s: 'building', dur: '52s', age: 'just now', env: 'Preview' },
  { n: FAILED.n, sha: FAILED.sha, msg: 'checkout: load Stripe customer from session', branch: 'main', who: 'MC', s: 'failed', dur: '1m 32s', age: '18m ago', env: 'Canary' },
  { n: PROD.n, sha: PROD.sha, msg: 'chore(deps): bump next to 15.3.2', branch: 'main', who: 'JR', s: 'ready', dur: '41s', age: '2h ago', env: 'Production' },
  { n: 4824, sha: '1d9f6c2', msg: 'onboarding: tighten empty-state copy', branch: 'feat/onboarding-copy', who: 'PS', s: 'ready', dur: '38s', age: '3h ago', env: 'Preview' },
  { n: 4823, sha: 'b88a0e1', msg: 'perf: cache product grid at the edge', branch: 'main', who: 'JR', s: 'ready', dur: '44s', age: 'Yesterday', env: 'Production' },
  { n: 4822, sha: '3f61d07', msg: 'feat(search): typo-tolerant product search', branch: 'feat/search-v2', who: 'PS', s: 'ready', dur: '47s', age: 'Yesterday', env: 'Preview' },
  { n: 4821, sha: 'c09d4e2', msg: 'fix: round INR prices half-up at checkout', branch: 'main', who: 'MC', s: 'ready', dur: '39s', age: 'Oct 31', env: 'Production' },
  { n: 4820, sha: '62ab4f8', msg: 'feat(cart): persist cart across devices', branch: 'feat/cart-sync', who: 'JR', s: 'ready', dur: '45s', age: 'Oct 31', env: 'Preview' },
];

const COLS = { status: 96, branch: 178, author: 112, dur: 56, age: 70 };

function DeploysScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k} tab="Deploys" pad="20px 24px 24px">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
        {/* header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={display(k, 24, { color: c.ink })}>Deployments</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <GitBranch size={12} color={c.muted} />
              <span style={mono(k, 12, { color: c.muted, lineHeight: 1 })}>{TEAM}/{PROJECT}</span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>· auto-deploys main · previews on every push</span>
            </span>
          </span>
          <span style={{ flex: 1 }} />
          <Select k={k} value="All branches" />
          <Select k={k} value="Any status" />
          <span data-goto="logs" style={{ display: 'inline-flex' }}>
            <KButton k={k} kind="secondary" size="sm" style={{ height: 32 }} icon={<ArrowUpRight size={13} />}>
              View logs
            </KButton>
          </span>
        </div>
        {/* table */}
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 34, padding: '0 16px', borderBottom: `1px solid ${c.border}`, background: c.raised, flexShrink: 0 }}>
            <span style={{ width: COLS.status }}><Label k={k}>Status</Label></span>
            <span style={{ flex: 1 }}><Label k={k}>Deployment</Label></span>
            <span style={{ width: COLS.branch }}><Label k={k}>Branch</Label></span>
            <span style={{ width: COLS.author }}><Label k={k}>Author</Label></span>
            <span style={{ width: COLS.dur, textAlign: 'right' }}><Label k={k}>Build</Label></span>
            <span style={{ width: COLS.age, textAlign: 'right' }}><Label k={k}>Age</Label></span>
          </div>
          {DEPLOYS.map((d) => {
            const col = STATUS_COL(k, d.s);
            const failed = d.s === 'failed';
            return (
              <div key={d.n} data-goto={failed ? 'logs' : 'deploys'} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '11px 16px', borderBottom: `1px solid ${c.border}`, background: failed ? tint(c.danger, 6) : undefined, boxShadow: failed ? `inset 2px 0 0 ${c.danger}` : undefined }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: COLS.status, display: 'flex', alignItems: 'center', gap: 9 }}>
                    {d.s === 'building' ? <LoaderCircle size={13} color={col} /> : <StatusDot k={k} s={d.s} />}
                    <span style={body(k, 13, { color: d.s === 'ready' ? c.ink : col, fontWeight: 500, lineHeight: 1, textTransform: 'capitalize' })}>{d.s}</span>
                  </span>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={body(k, 13, { color: c.ink, fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{d.msg}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={mono(k, 11.5, { color: c.muted, lineHeight: 1 })}>#{d.n}</span>
                      <GitCommitHorizontal size={12} color={c.muted} />
                      <span style={mono(k, 11.5, { color: c.muted, lineHeight: 1 })}>{d.sha}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', height: 17, padding: '0 6px', borderRadius: 4, background: d.env === 'Production' ? tint(c.success, 14) : d.env === 'Canary' ? tint(c.danger, 14) : c.raised }}>
                        <span style={body(k, 10.5, { color: d.env === 'Production' ? c.success : d.env === 'Canary' ? c.danger : c.muted, fontWeight: 600, lineHeight: 1 })}>
                          {d.env}
                          {d.n === PROD.n ? ' · Current' : ''}
                        </span>
                      </span>
                    </span>
                  </span>
                  <span style={{ width: COLS.branch, display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                    <GitBranch size={12} color={c.muted} />
                    <span style={mono(k, 12, { color: c.ink, lineHeight: 1, overflow: 'hidden', textOverflow: 'ellipsis' })}>{d.branch}</span>
                  </span>
                  <span style={{ width: COLS.author, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Av k={k} who={d.who} />
                    <span style={body(k, 12.5, { color: c.ink, lineHeight: 1 })}>{PEOPLE[d.who]}</span>
                  </span>
                  <span style={{ width: COLS.dur, textAlign: 'right', ...mono(k, 12, { color: d.s === 'building' ? c.accent : c.ink, lineHeight: 1 }) }}>{d.dur}</span>
                  <span style={{ width: COLS.age, textAlign: 'right', ...body(k, 12.5, { color: c.muted, lineHeight: 1 }) }}>{d.age}</span>
                </div>
                {failed && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingLeft: COLS.status + 12 }}>
                    <TriangleAlert size={13} color={c.danger} />
                    <span style={body(k, 12, { color: c.ink, lineHeight: 1, whiteSpace: 'nowrap' })}>Canary aborted {FAILED.abortedAt}</span>
                    <span style={mono(k, 11.5, { color: c.danger, lineHeight: 1 })}>POST /api/checkout · 10/238 → 4.2% 5xx</span>
                    <span style={body(k, 12, { color: c.muted, lineHeight: 1, whiteSpace: 'nowrap' })}>· prod kept #{PROD.n}</span>
                    <span style={{ flex: 1 }} />
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                      <span style={body(k, 12, { color: c.accent, fontWeight: 600, lineHeight: 1, whiteSpace: 'nowrap' })}>View logs</span>
                      <ArrowUpRight size={12} color={c.accent} />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px', borderTop: `1px solid ${c.border}`, flexShrink: 0 }}>
            <span style={body(k, 12, { color: c.muted })}>Showing 8 of 4,827 deployments · 31 this week · median build 42s</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12, { color: c.ink, fontWeight: 500 })}>Load more</span>
          </div>
        </KCard>
      </div>

      {/* right rail */}
      <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 16, flexShrink: 0 }}>
        <KCard k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Label k={k}>Production</Label>
            <span style={{ flex: 1 }} />
            <KBadge k={k} tone="success">
              <CircleCheck size={12} /> Healthy
            </KBadge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe size={14} color={c.primary} />
              <span style={mono(k, 15, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>{PROD_DOMAIN}</span>
              <ExternalLink size={12} color={c.muted} />
            </span>
            <span style={mono(k, 11.5, { color: c.muted, lineHeight: 1.2 })}>{PROJECT}.relay.app · www.{PROD_DOMAIN}</span>
          </div>
          <div data-goto="deploys" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 11px', borderRadius: k.radius.md, background: c.raised, border: `1px solid ${c.border}` }}>
            <StatusDot k={k} s="ready" size={7} />
            <span style={mono(k, 12, { color: c.ink, lineHeight: 1 })}>#{PROD.n}</span>
            <span style={mono(k, 12, { color: c.muted, lineHeight: 1 })}>{PROD.sha} · main</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>promoted 12:31</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {([
              ['1.82M', 'Requests 24h'],
              ['64 ms', 'p75 latency'],
              ['0.02%', 'Error rate'],
            ] as [string, string][]).map(([v, l]) => (
              <span key={l} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, padding: '9px 10px', borderRadius: k.radius.sm, border: `1px solid ${c.border}` }}>
                <span style={mono(k, 15, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>{v}</span>
                <span style={body(k, 10.5, { color: c.muted, lineHeight: 1 })}>{l}</span>
              </span>
            ))}
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {['iad1', 'fra1', 'bom1', 'sin1'].map((r) => (
              <Chip key={r} k={k}>{r}</Chip>
            ))}
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1, whiteSpace: 'nowrap' })}>+312</span>
            <span style={{ flex: 1 }} />
            <RotateCcw size={12} color={c.muted} style={{ flexShrink: 0 }} />
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>Rollback</span>
          </span>
        </KCard>

        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderBottom: `1px solid ${c.border}` }}>
            <LoaderCircle size={13} color={c.accent} />
            <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>Building #{FIX.n}</span>
            <span style={mono(k, 11.5, { color: c.muted, lineHeight: 1 })}>{FIX.sha}</span>
            <span style={{ flex: 1 }} />
            <span style={mono(k, 12, { color: c.accent, lineHeight: 1 })}>0:52</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, padding: '12px 14px', background: c.bg, minHeight: 0 }}>
            {([
              ['14:31:39', 'Queued ', c.ink, 'iad1 · 8 vCPU · 16 GB', c.muted],
              ['14:31:40', 'Cloning ', c.ink, `${PROJECT}@${FIX.sha}`, c.accent],
              ['14:31:41', 'Build cache restored ', c.ink, '412 MB · hit', c.success],
              ['14:31:42', 'Detected ', c.ink, 'Next.js 15.3.2 · Node 22.11', c.muted],
              ['14:31:43', '$ ', c.success, 'pnpm install --frozen-lockfile', c.ink],
              ['14:31:51', '+1,284 packages ', c.ink, 'in 7.3s', c.muted],
              ['14:31:51', '$ ', c.success, 'next build', c.ink],
              ['14:32:18', '✓ Compiled successfully ', c.success, 'in 27.1s', c.muted],
              ['14:32:19', 'Linting and type checks ', c.ink, '0 errors', c.success],
              ['14:32:24', 'Collecting page data ', c.ink, '38 routes', c.muted],
              ['14:32:27', 'λ /api/checkout ', c.ink, '1.4 MB · node22', c.muted],
              ['14:32:32', 'Generating static pages ', c.ink, '(31/38)', c.accent],
            ] as [string, string, string, string, string][]).map(([t, a, ac, b, bc], i) => (
              <span key={i} style={{ display: 'flex', gap: 10 }}>
                <span style={mono(k, 11, { color: tint(c.muted, 70) })}>{t}</span>
                <span style={mono(k, 11, { color: ac })}>
                  {a}
                  <span style={{ color: bc }}>{b}</span>
                </span>
              </span>
            ))}
            <span style={{ display: 'flex', gap: 10 }}>
              <span style={mono(k, 11, { color: 'transparent' })}>14:32:32</span>
              <span style={{ width: 7, height: 14, background: c.primary, opacity: 0.85 }} />
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderTop: `1px solid ${c.border}` }}>
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.35 })}>Fixes the 500 that aborted #{FAILED.n}. Promotes via 5% canary when ready.</span>
          </div>
        </KCard>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 2 · LOGS — runtime logs                                                   */
/* ======================================================================== */

type Lvl = 'info' | 'warn' | 'error';
interface LogRow { t: string; lvl: Lvl; code: number; m: string; path: string; ms: number; region: string; dep: number; msg: string; open?: boolean }
const LOGS: LogRow[] = [
  { t: '14:15:11.640', lvl: 'error', code: 500, m: 'POST', path: '/api/checkout', ms: 92, region: 'fra1', dep: FAILED.n, msg: "TypeError: Cannot read properties of null (reading 'id')" },
  { t: '14:15:09.207', lvl: 'info', code: 200, m: 'GET', path: '/api/products?cat=bags&page=2', ms: 41, region: 'fra1', dep: PROD.n, msg: '24 items · cache HIT' },
  { t: '14:15:07.955', lvl: 'warn', code: 429, m: 'POST', path: '/api/cart', ms: 3, region: 'bom1', dep: PROD.n, msg: 'rate limited · 60 req/min per IP' },
  { t: '14:15:06.402', lvl: 'info', code: 200, m: 'GET', path: '/', ms: 18, region: 'iad1', dep: FAILED.n, msg: 'edge render · 14.2 kB' },
  { t: '14:15:03.118', lvl: 'info', code: 201, m: 'POST', path: '/api/checkout', ms: 214, region: 'iad1', dep: PROD.n, msg: 'order ord_9KQ2 · $148.00' },
  { t: '14:14:52.318', lvl: 'error', code: 500, m: 'POST', path: '/api/checkout', ms: 87, region: 'iad1', dep: FAILED.n, msg: "TypeError: Cannot read properties of null (reading 'id')", open: true },
  { t: '14:14:51.447', lvl: 'info', code: 200, m: 'GET', path: '/api/products/tote-01', ms: 38, region: 'iad1', dep: FAILED.n, msg: 'cache MISS · revalidated' },
  { t: '14:14:50.093', lvl: 'info', code: 304, m: 'GET', path: '/_next/static/chunks/app-3fa9c1.js', ms: 2, region: 'fra1', dep: PROD.n, msg: 'not modified' },
  { t: '14:14:49.760', lvl: 'error', code: 500, m: 'POST', path: '/api/checkout', ms: 84, region: 'fra1', dep: FAILED.n, msg: "TypeError: Cannot read properties of null (reading 'id')" },
];
const LW = { t: 104, lvl: 52, code: 40, m: 54, path: 246, ms: 58, region: 50, dep: 60 };

// Requests per minute, 14:02–14:31 (30 bars); errors only in 14:14 (6) and 14:15 (4) = 10.
const RPM = [1182, 1214, 1240, 1198, 1263, 1301, 1277, 1245, 1229, 1312, 1288, 1351, 1374, 1402, 1396, 1342, 1318, 1290, 1266, 1251, 1233, 1279, 1304, 1287, 1262, 1248, 1271, 1296, 1310, 1244];
const ERR: Record<number, number> = { 12: 6, 13: 4 };

function LogsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const lvlCol = (l: Lvl) => (l === 'error' ? c.danger : l === 'warn' ? c.accent : c.muted);
  const codeCol = (n: number) => (n >= 500 ? c.danger : n >= 400 ? c.accent : n >= 300 ? c.muted : c.success);
  const max = Math.max(...RPM);
  return (
    <Shell k={k} tab="Logs" pad="16px 24px 20px">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
        {/* filter bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ flex: 1, display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 10px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, minWidth: 0 }}>
            <Search size={13} color={c.muted} />
            <span style={mono(k, 12, { color: c.ink, lineHeight: 1 })}>
              <span style={{ color: c.accent }}>route:</span>/api/checkout <span style={{ color: c.accent }}>status:</span>5xx
            </span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', height: 32, padding: 3, gap: 2, borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, boxSizing: 'border-box' }}>
            {(['All', 'Info', 'Warn', 'Error'] as const).map((l) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 24, padding: '0 9px', borderRadius: k.radius.sm - 2, background: l === 'All' ? c.raised : 'transparent' }}>
                {l !== 'All' && <span style={{ width: 6, height: 6, borderRadius: 3, background: l === 'Error' ? c.danger : l === 'Warn' ? c.accent : c.muted }} />}
                <span style={body(k, 12, { color: l === 'All' ? c.ink : c.muted, fontWeight: 500, lineHeight: 1 })}>{l}</span>
              </span>
            ))}
          </span>
          <Select k={k} label="Route" value="/api/*" mono />
          <Select k={k} label="Deploy" value="All" />
          <Select k={k} label="" value="14:02 – 14:32 UTC" mono />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 11px', borderRadius: k.radius.button, border: `1px solid ${tint(c.success, 35)}`, background: tint(c.success, 10) }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: c.success }} />
            <span style={body(k, 12, { color: c.success, fontWeight: 600, lineHeight: 1 })}>Live</span>
            <Pause size={11} color={c.success} />
          </span>
        </div>

        {/* volume histogram + canary verdict */}
        <KCard k={k} pad={0} style={{ display: 'flex', alignItems: 'stretch', overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 16px', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={mono(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>38,473</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>requests</span>
              <span style={mono(k, 13, { color: c.danger, fontWeight: 600, lineHeight: 1 })}>10</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>× 5xx, all from #{FAILED.n}</span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: tint(c.muted, 40) }} />
                <span style={body(k, 11, { color: c.muted, lineHeight: 1 })}>req/min</span>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c.danger }} />
                <span style={body(k, 11, { color: c.muted, lineHeight: 1 })}>errors</span>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 44 }}>
              {RPM.map((v, i) => (
                <span key={i} style={{ flex: 1, height: (v / max) * 44, borderRadius: 2, background: ERR[i] ? `linear-gradient(to top, ${c.danger} ${ERR[i] * 6}%, ${tint(c.muted, 40)} ${ERR[i] * 6}%)` : tint(c.muted, 40), boxShadow: ERR[i] ? `0 0 0 1px ${tint(c.danger, 60)}` : undefined }} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              {['14:02', '14:08', '14:14', '14:20', '14:26', '14:31'].map((t) => (
                <span key={t} style={mono(k, 10, { color: c.muted, lineHeight: 1 })}>{t}</span>
              ))}
            </div>
          </div>
          <div data-goto="deploys" style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 7, padding: '12px 16px', borderLeft: `1px solid ${c.border}`, background: tint(c.danger, 5), flexShrink: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <StatusDot k={k} s="failed" size={7} />
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>Canary #{FAILED.n} aborted</span>
              <span style={{ flex: 1 }} />
              <span style={mono(k, 11, { color: c.muted, lineHeight: 1 })}>{FAILED.abortedAt}</span>
            </span>
            {([
              ['Traffic share', '5% · 72s'],
              ['Requests served', '238'],
              ['5xx responses', '10 = 4.2%'],
              ['Abort threshold', '> 1.0%'],
            ] as [string, string][]).map(([a, b]) => (
              <span key={a} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.1 })}>{a}</span>
                <span style={mono(k, 11.5, { color: a === '5xx responses' ? c.danger : c.ink, lineHeight: 1.1 })}>{b}</span>
              </span>
            ))}
          </div>
        </KCard>

        {/* log table */}
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 30, padding: '0 16px', borderBottom: `1px solid ${c.border}`, background: c.raised, flexShrink: 0 }}>
            <span style={{ width: LW.t }}><Label k={k}>Time UTC</Label></span>
            <span style={{ width: LW.lvl }}><Label k={k}>Level</Label></span>
            <span style={{ width: LW.code }}><Label k={k}>Code</Label></span>
            <span style={{ width: LW.m }}><Label k={k}>Method</Label></span>
            <span style={{ width: LW.path }}><Label k={k}>Path</Label></span>
            <span style={{ width: LW.ms, textAlign: 'right' }}><Label k={k}>Latency</Label></span>
            <span style={{ width: LW.region }}><Label k={k}>Region</Label></span>
            <span style={{ width: LW.dep }}><Label k={k}>Deploy</Label></span>
            <span style={{ flex: 1 }}><Label k={k}>Message</Label></span>
          </div>
          {LOGS.map((r) => {
            const err = r.lvl === 'error';
            return (
              <div key={r.t} data-goto={r.open ? undefined : r.dep === FAILED.n ? 'deploys' : undefined} style={{ display: 'flex', flexDirection: 'column', background: r.open ? tint(c.danger, 9) : err ? tint(c.danger, 4) : undefined, boxShadow: r.open ? `inset 2px 0 0 ${c.danger}` : undefined, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 28, padding: '0 16px' }}>
                  <span style={{ width: LW.t, ...mono(k, 11.5, { color: c.muted, lineHeight: 1 }) }}>{r.t}</span>
                  <span style={{ width: LW.lvl, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 3, background: lvlCol(r.lvl) }} />
                    <span style={mono(k, 11.5, { color: lvlCol(r.lvl), lineHeight: 1 })}>{r.lvl}</span>
                  </span>
                  <span style={{ width: LW.code, ...mono(k, 11.5, { color: codeCol(r.code), fontWeight: 600, lineHeight: 1 }) }}>{r.code}</span>
                  <span style={{ width: LW.m, ...mono(k, 11.5, { color: c.ink, lineHeight: 1 }) }}>{r.m}</span>
                  <span style={{ width: LW.path, ...mono(k, 11.5, { color: c.ink, lineHeight: 1, overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{r.path}</span>
                  <span style={{ width: LW.ms, textAlign: 'right', ...mono(k, 11.5, { color: r.ms > 200 ? c.accent : c.ink, lineHeight: 1 }) }}>{r.ms} ms</span>
                  <span style={{ width: LW.region, ...mono(k, 11.5, { color: c.muted, lineHeight: 1 }) }}>{r.region}</span>
                  <span style={{ width: LW.dep, ...mono(k, 11.5, { color: r.dep === FAILED.n ? c.danger : c.muted, lineHeight: 1 }) }}>#{r.dep}</span>
                  <span style={{ flex: 1, minWidth: 0, ...mono(k, 11.5, { color: err ? c.danger : c.muted, lineHeight: 1, overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{r.msg}</span>
                  {r.open ? <ChevronDown size={13} color={c.danger} /> : <ChevronRight size={13} color={tint(c.muted, 60)} />}
                </div>
                {r.open && (
                  <div style={{ display: 'flex', gap: 14, padding: '4px 16px 14px 16px' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Chip k={k} col={c.danger}>req_01JBX7Q4M2</Chip>
                        <Chip k={k}>
                          dpl_{FAILED.n} · {FAILED.sha}
                        </Chip>
                        <Chip k={k}>guest · cart 3 items</Chip>
                        <span style={{ flex: 1 }} />
                        <span data-goto="deploys" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <span style={body(k, 11.5, { color: c.accent, fontWeight: 600, lineHeight: 1 })}>Open deploy #{FAILED.n}</span>
                          <ArrowUpRight size={11} color={c.accent} />
                        </span>
                      </span>
                      <Code
                        k={k}
                        size={11.5}
                        lines={[
                          [["TypeError: Cannot read properties of null (reading 'id')", c.danger]],
                          [['    at ', c.muted], ['getCustomer', c.ink], [' (', c.muted], ['src/lib/stripe.ts:42:31', c.accent], [')', c.muted]],
                          [['    at ', c.muted], ['POST', c.ink], [' (', c.muted], ['app/api/checkout/route.ts:18:22', c.accent], [')', c.muted]],
                          [['    at ', c.muted], ['async AppRouteRouteModule.handle', c.muted], [' (next/dist/server/route-modules/app-route/module.js:1:8714)', tint(c.muted, 70)]],
                          [['    at ', c.muted], ['async relayEdgeHandler', c.muted], [' (relay/runtime/node22/handler.mjs:211:9)', tint(c.muted, 70)]],
                        ]}
                      />
                    </div>
                    <div style={{ width: 448, display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 7, height: 20 }}>
                        <GitCommitHorizontal size={12} color={c.muted} />
                        <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>Introduced in</span>
                        <span style={mono(k, 11.5, { color: c.ink, lineHeight: 1 })}>{FAILED.sha}</span>
                        <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>· Maya Chen · {FAILED.at}</span>
                      </span>
                      <Code
                        k={k}
                        size={11.5}
                        numbered={40}
                        hl={42}
                        lines={[
                          [['export async function ', c.accent], ['getCustomer', c.ink], ['(s: Session) {', c.ink]],
                          [['  const ', c.accent], ['user = await db.user.find(s.uid)', c.ink]],
                          [['  return ', c.accent], ['stripe.customers.get(', c.ink], ['user.', c.ink], ['stripeCustomer', c.danger], ['.id)', c.ink]],
                          [['}', c.ink]],
                          [['// guest sessions have no stripeCustomer', tint(c.muted, 80)]],
                        ]}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32, padding: '0 16px', borderTop: `1px solid ${c.border}`, flexShrink: 0 }}>
            <Clock size={12} color={c.muted} />
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>Retained 3 days on Pro · streaming from 4 regions</span>
            <span style={{ flex: 1 }} />
            <span data-goto="deploys" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <LoaderCircle size={12} color={c.accent} />
              <span style={body(k, 11.5, { color: c.ink, lineHeight: 1 })}>Fix</span>
              <span style={mono(k, 11.5, { color: c.accent, lineHeight: 1 })}>
                #{FIX.n} · {FIX.sha}
              </span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>is building</span>
            </span>
          </div>
        </KCard>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 3 · DOCS — Deploy a Next.js app                                          */
/* ======================================================================== */

const DOC_NAV: [string, [string, string?][]][] = [
  ['Getting started', [['Introduction'], ['Quickstart'], ['The relay CLI']]],
  ['Frameworks', [['Next.js'], ['Remix'], ['Astro'], ['SvelteKit']]],
  ['Configuration', [['relay.json'], ['Environment variables'], ['Domains']]],
  ['Deployments', [['Previews', 'deploys'], ['Canary rollouts'], ['Rollbacks']]],
  ['Observability', [['Runtime logs', 'logs'], ['Usage & limits', 'pricing']]],
];

function Step({ k, n, title, children }: { k: Kit; n: number; title: string; children: ReactNode }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', gap: 14 }}>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span style={{ width: 24, height: 24, borderRadius: 12, border: `1px solid ${c.border}`, background: c.raised, display: 'grid', placeItems: 'center' }}>
          <span style={mono(k, 11.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>{n}</span>
        </span>
        <span style={{ flex: 1, width: 1, background: c.border }} />
      </span>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, paddingBottom: 4 }}>
        <span style={display(k, 16, { color: c.ink, letterSpacing: '-0.01em', lineHeight: '24px' })}>{title}</span>
        {children}
      </div>
    </div>
  );
}

function DocsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const k_ = c.accent; // json keys
  const s_ = c.primary; // strings
  const p_ = c.muted; // punctuation
  return (
    <Shell k={k} active="Docs" pad={0}>
      {/* left nav */}
      <div style={{ width: 236, display: 'flex', flexDirection: 'column', gap: 16, padding: '20px 16px 20px 24px', borderRight: `1px solid ${c.border}`, flexShrink: 0 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface }}>
          <BookOpen size={13} color={c.muted} />
          <span style={body(k, 12.5, { color: c.ink, lineHeight: 1, flex: 1 })}>Docs</span>
          <span style={mono(k, 11, { color: c.muted, lineHeight: 1 })}>v3.0</span>
          <ChevronDown size={12} color={c.muted} />
        </span>
        {DOC_NAV.map(([sec, items]) => (
          <div key={sec} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ padding: '0 0 6px 10px' }}>
              <Label k={k}>{sec}</Label>
            </span>
            {items.map(([it, goto]) => {
              const on = it === 'Next.js';
              return (
                <span key={it} data-goto={goto} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 27, padding: '0 10px', borderRadius: k.radius.sm, background: on ? c.raised : 'transparent', boxShadow: on ? `inset 2px 0 0 ${c.primary}` : undefined }}>
                  <span style={body(k, 13, { color: on ? c.ink : c.muted, fontWeight: on ? 600 : 400, lineHeight: 1 })}>{it}</span>
                  {it === 'Canary rollouts' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', height: 16, padding: '0 5px', borderRadius: 4, background: tint(c.primary, 16) }}>
                      <span style={body(k, 9.5, { color: c.primary, fontWeight: 700, lineHeight: 1 })}>NEW</span>
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      {/* article */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 40px 0 40px', minWidth: 0, overflow: 'hidden' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>Frameworks</span>
          <ChevronRight size={12} color={c.muted} />
          <span style={body(k, 12, { color: c.ink, lineHeight: 1 })}>Next.js</span>
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={display(k, 32, { color: c.ink })}>Deploy a Next.js app</span>
          <span style={body(k, 14, { color: c.muted, lineHeight: 1.5 })}>Link a repo, commit a relay.json, and every push to main ships through a canary before it reaches production. About four minutes end to end.</span>
        </span>

        <Step k={k} n={1} title="Link the project">
          <Code
            k={k}
            title="terminal"
            lang="sh"
            size={11.5}
            lines={[
              [['$ ', c.success], ['npx relay link', c.ink]],
              [['? ', c.accent], ['Team ', c.muted], [TEAM, c.ink], ['  Project ', c.muted], [PROJECT, c.ink], ['  Framework ', c.muted], ['Next.js 15.3 (detected)', c.ink]],
              [['✓ ', c.success], ['Linked to github.com/northwind/atlas-web · wrote .relay/project.json', c.muted]],
            ]}
          />
        </Step>

        <Step k={k} n={2} title="Add relay.json">
          <div style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
            <div style={{ flex: 1.55, display: 'flex', minWidth: 0 }}>
              <Code
                k={k}
                title="relay.json"
                size={11.5}
                numbered={1}
                grow
                lines={[
                  [['{', p_]],
                  [['  "framework"', k_], [': ', p_], ['"nextjs"', s_], [',', p_]],
                  [['  "regions"', k_], [': [', p_], ['"iad1"', s_], [', ', p_], ['"fra1"', s_], [', ', p_], ['"bom1"', s_], [', ', p_], ['"sin1"', s_], ['],', p_]],
                  [['  "rollout"', k_], [': {', p_]],
                  [['    "canary"', k_], [': ', p_], ['5', c.ink], [',', p_], ['          // % of traffic', tint(c.muted, 70)]],
                  [['    "abortOn"', k_], [': ', p_], ['"5xx > 1%"', s_]],
                  [['  },', p_]],
                  [['  "env"', k_], [': { ', p_], ['"STRIPE_SECRET_KEY"', k_], [': ', p_], ['"@stripe-live"', s_], [' }', p_]],
                  [['}', p_]],
                ]}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 14px', borderRadius: k.radius.md, border: `1px solid ${tint(c.accent, 35)}`, background: tint(c.accent, 8), minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Info size={14} color={c.accent} />
                <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>Canaries guard production</span>
              </span>
              <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.5 })}>
                New builds take <span style={{ ...mono(k, 12), color: c.ink }}>5%</span> of traffic first. If more than <span style={{ ...mono(k, 12), color: c.ink }}>1%</span> of their responses are 5xx, Relay aborts and production never changes: no rollback needed.
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {(['build', 'canary 5%', 'prod 100%'] as const).map((st, i) => (
                  <span key={st} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {i > 0 && <ChevronRight size={11} color={c.muted} />}
                    <Chip k={k} col={i === 1 ? c.accent : i === 2 ? c.success : undefined}>{st}</Chip>
                  </span>
                ))}
              </span>
              <span style={mono(k, 11, { color: c.muted, lineHeight: 1.4, whiteSpace: 'normal' })}>abort if 5xx &gt; 1% · promote after 1,000 clean req</span>
              <span style={{ flex: 1 }} />
              <span data-goto="logs" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={body(k, 12, { color: c.accent, fontWeight: 600, lineHeight: 1 })}>See an aborted canary in Logs</span>
                <ArrowUpRight size={12} color={c.accent} />
              </span>
            </div>
          </div>
        </Step>

        <Step k={k} n={3} title="Deploy">
          <Code
            k={k}
            title="terminal"
            lang="sh"
            size={11.5}
            lines={[
              [['$ ', c.success], [k.hero.cta, c.ink]],
              [['✓ ', c.success], ['Built in 41s  ', c.ink], ['→ canary 5% · 0 errors / 1,000 req · promoted', c.muted]],
              [['✓ ', c.success], ['Production  ', c.ink], [`https://${PROD_DOMAIN}`, c.accent], ['  #4825', c.muted]],
            ]}
          />
        </Step>
      </div>

      {/* on-page TOC */}
      <div style={{ width: 216, display: 'flex', flexDirection: 'column', gap: 14, padding: '24px 24px 20px 4px', flexShrink: 0 }}>
        <Label k={k}>On this page</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, borderLeft: `1px solid ${c.border}` }}>
          {([
            ['Link the project', false, 0],
            ['Add relay.json', true, 0],
            ['Canary rollouts', false, 1],
            ['Environment variables', false, 1],
            ['Deploy', false, 0],
            ['Custom domains', false, 0],
            ['Troubleshooting', false, 0],
          ] as [string, boolean, number][]).map(([t, on, lvl]) => (
            <span key={t} style={{ display: 'flex', alignItems: 'center', height: 27, padding: `0 0 0 ${12 + lvl * 12}px`, boxShadow: on ? `inset 2px 0 0 ${c.primary}` : undefined }}>
              <span style={body(k, 12.5, { color: on ? c.ink : c.muted, fontWeight: on ? 600 : 400, lineHeight: 1 })}>{t}</span>
            </span>
          ))}
        </div>
        <div data-goto="deploys" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14, borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.surface }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Terminal size={13} color={c.primary} />
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>Your project</span>
          </span>
          <span style={mono(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>{TEAM}/{PROJECT}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <StatusDot k={k} s="failed" size={6} />
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.2 })}>
              #{FAILED.n} canary aborted
            </span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={body(k, 12, { color: c.accent, fontWeight: 600, lineHeight: 1 })}>Open deployments</span>
            <ArrowUpRight size={12} color={c.accent} />
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
          <Label k={k}>Related</Label>
          {([
            ['Reading runtime logs', 'logs'],
            ['Rolling back a deploy', 'deploys'],
            ['Build minutes & billing', 'pricing'],
          ] as [string, string][]).map(([t, g]) => (
            <span key={t} data-goto={g} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ChevronRight size={12} color={c.muted} />
              <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.2 })}>{t}</span>
            </span>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: `1px solid ${c.border}` }}>
          <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>Was this page helpful?</span>
          <span style={{ display: 'flex', gap: 6 }}>
            {['Yes', 'No'].map((t) => (
              <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 12px', borderRadius: k.radius.sm, border: `1px solid ${c.border}` }}>
                <span style={body(k, 12, { color: c.ink, lineHeight: 1 })}>{t}</span>
              </span>
            ))}
          </span>
          <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.4 })}>Updated 28 Oct 2026 · Edit on GitHub</span>
        </div>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 4 · PRICING — usage-based, with a worked bill                            */
/* ======================================================================== */

interface Plan { id: string; name: string; price: string; per: string; blurb: string; incl: [string, string][]; over: [string, string][] | null; specs: [string, string][]; feats: string[]; cta: string; hot?: boolean }
const PLANS: Plan[] = [
  {
    id: 'hobby', name: 'Hobby', price: '$0', per: 'forever', blurb: 'Personal projects and prototypes.',
    incl: [['Builds', '100 min'], ['Bandwidth', '50 GB'], ['Invocations', '100K']],
    over: null,
    specs: [['Members', '1'], ['Concurrent builds', '1'], ['Log retention', '1 hour'], ['Regions', '1']],
    feats: ['Preview deploy on every push', 'Hard limits, never billed', 'Community support'],
    cta: 'Start deploying',
  },
  {
    id: 'pro', name: 'Pro', price: '$20', per: 'per member / mo', blurb: 'Teams shipping to production.',
    incl: [['Builds', '1,000 min'], ['Bandwidth', '500 GB'], ['Invocations', '2M']],
    over: [['$0.008', '/min'], ['$0.15', '/GB'], ['$0.60', '/1M']],
    specs: [['Members', 'up to 25'], ['Concurrent builds', '3'], ['Log retention', '3 days'], ['Regions', 'up to 6']],
    feats: ['Canary rollouts + auto-abort', 'Spend cap & usage alerts', 'Email support · 1 day'],
    cta: 'Start Pro trial', hot: true,
  },
  {
    id: 'team', name: 'Team', price: '$45', per: 'per member / mo', blurb: 'Larger orgs with compliance needs.',
    incl: [['Builds', '5,000 min'], ['Bandwidth', '2 TB'], ['Invocations', '10M']],
    over: [['$0.006', '/min'], ['$0.10', '/GB'], ['$0.40', '/1M']],
    specs: [['Members', 'unlimited'], ['Concurrent builds', '10'], ['Log retention', '30 days'], ['Regions', 'all 18']],
    feats: ['SSO, SCIM & audit log', '99.99% uptime SLA', 'Slack support · 4 h'],
    cta: 'Talk to us',
  },
];

// October 2026, northwind on Pro, 4 members:
// seats 4 × 20 = 80.00 · builds 1,240 − 1,000 = 240 × 0.008 = 1.92
// bandwidth 812 − 500 = 312 GB × 0.15 = 46.80 · invocations 3.4M − 2M = 1.4M × 0.60 = 0.84
// total 80.00 + 1.92 + 46.80 + 0.84 = 129.56. Same usage on Team: 4 × 45 = 180.00, all included.
const BILL: [string, string, string, string][] = [
  ['Seats', '4 members × $20', '', '80.00'],
  ['Build minutes', '1,240 used − 1,000 incl.', '240 × $0.008', '1.92'],
  ['Bandwidth', '812 GB used − 500 GB incl.', '312 × $0.15', '46.80'],
  ['Invocations', '3.4M used − 2M incl.', '1.4 × $0.60', '0.84'],
];

function PricingScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k} active="Pricing" pad="22px 32px 24px">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={display(k, 32, { color: c.ink })}>Pay per seat. Usage only past what’s included.</span>
            <span style={body(k, 14, { color: c.muted })}>Included usage is pooled across the team. Overage is metered to the minute, GB and million invocations: no tiers, no surprise multipliers.</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', height: 32, padding: 3, gap: 2, borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, boxSizing: 'border-box', flexShrink: 0 }}>
            {['Monthly', 'Yearly · 2 months free'].map((l, i) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 10px', borderRadius: k.radius.sm - 2, background: i === 0 ? c.raised : 'transparent' }}>
                <span style={body(k, 12, { color: i === 0 ? c.ink : c.muted, fontWeight: 500, lineHeight: 1 })}>{l}</span>
              </span>
            ))}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0 }}>
          {/* plans */}
          <div style={{ flex: 1, display: 'flex', gap: 14, minWidth: 0 }}>
            {PLANS.map((p) => (
              <KCard key={p.id} k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0, border: `1px solid ${p.hot ? tint(c.primary, 55) : c.border}`, background: p.hot ? `linear-gradient(180deg, ${tint(c.glow, 70)}, ${c.surface} 45%)` : c.surface }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 26 }}>
                  <span style={display(k, 18, { color: c.ink, letterSpacing: '-0.01em' })}>{p.name}</span>
                  <span style={{ flex: 1 }} />
                  {p.hot && (
                    <KBadge k={k} tone="success">
                      <span style={{ fontSize: 11 }}>Your plan</span>
                    </KBadge>
                  )}
                </div>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
                    <span style={mono(k, 32, { color: c.ink, fontWeight: 600, lineHeight: 1, letterSpacing: '-0.02em' })}>{p.price}</span>
                    <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>{p.per}</span>
                  </span>
                  <span style={body(k, 12.5, { color: c.muted })}>{p.blurb}</span>
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.bg, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 26, padding: '0 10px', borderBottom: `1px solid ${c.border}` }}>
                    <span style={{ flex: 1 }}><Label k={k}>Included</Label></span>
                    <span style={{ width: 78, textAlign: 'right' }}><Label k={k}>Then</Label></span>
                  </div>
                  {p.incl.map(([l, v], i) => (
                    <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px', borderBottom: i < 2 ? `1px solid ${c.border}` : undefined }}>
                      <span style={body(k, 12, { color: c.muted, lineHeight: 1, flex: 1, whiteSpace: 'nowrap' })}>{l}</span>
                      <span style={mono(k, 12, { color: c.ink, lineHeight: 1 })}>{v}</span>
                      <span style={{ width: 78, textAlign: 'right', ...mono(k, 11.5, { color: p.over ? c.ink : c.muted, lineHeight: 1 }) }}>
                        {p.over ? (
                          <>
                            {p.over[i][0]}
                            <span style={{ color: c.muted }}>{p.over[i][1]}</span>
                          </>
                        ) : (
                          'stop'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {p.specs.map(([a, b]) => (
                    <span key={a} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={body(k, 12, { color: c.muted, lineHeight: 1.2, flex: 1 })}>{a}</span>
                      <span style={mono(k, 12, { color: c.ink, lineHeight: 1.2 })}>{b}</span>
                    </span>
                  ))}
                </div>
                <span style={{ height: 1, background: c.border, flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {p.feats.map((f) => (
                    <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Check size={13} color={c.primary} />
                      <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.2 })}>{f}</span>
                    </span>
                  ))}
                </div>
                <span style={{ flex: 1 }} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '10px 12px', borderRadius: k.radius.md, background: c.raised, border: `1px solid ${c.border}` }}>
                  <span style={body(k, 11, { color: c.muted, lineHeight: 1.2 })}>{p.id === 'hobby' ? 'Over the limit' : 'Team of 4, October usage'}</span>
                  <span style={mono(k, 13, { color: p.hot ? c.primary : c.ink, fontWeight: 600, lineHeight: 1.2 })}>{p.id === 'hobby' ? 'pauses · $0.00' : p.id === 'pro' ? '$129.56 / mo' : '$180.00 / mo'}</span>
                </span>
                <span data-goto={p.id === 'team' ? 'docs' : 'deploys'} style={{ display: 'flex' }}>
                  <KButton k={k} kind={p.hot ? 'primary' : 'secondary'} size="sm" style={{ flex: 1, height: 38 }}>
                    {p.cta}
                  </KButton>
                </span>
              </KCard>
            ))}
          </div>

          {/* worked bill */}
          <KCard k={k} pad={0} style={{ width: 372, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: '16px 18px 14px', borderBottom: `1px solid ${c.border}` }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Label k={k}>Worked example</Label>
                <span style={{ flex: 1 }} />
                <span style={mono(k, 11, { color: c.muted, lineHeight: 1 })}>inv_2026_10_0381</span>
              </span>
              <span style={display(k, 17, { color: c.ink, letterSpacing: '-0.01em' })}>{TEAM} · October 2026 · Pro</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 18px 12px' }}>
              {BILL.map(([l, calc, rate, amt]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: `1px dashed ${c.border}` }}>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                    <span style={body(k, 12.5, { color: c.ink, fontWeight: 500, lineHeight: 1.1 })}>{l}</span>
                    <span style={mono(k, 11, { color: c.muted, lineHeight: 1.1 })}>{calc}</span>
                    {rate && <span style={mono(k, 11, { color: c.accent, lineHeight: 1.1 })}>{rate}</span>}
                  </span>
                  <span style={mono(k, 13, { color: c.ink, lineHeight: 1.1 })}>${amt}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0 4px' }}>
                <span style={body(k, 13, { color: c.ink, fontWeight: 600, flex: 1 })}>Total</span>
                <span style={mono(k, 20, { color: c.primary, fontWeight: 600, lineHeight: 1 })}>$129.56</span>
              </div>
              <span style={mono(k, 10.5, { color: c.muted, lineHeight: 1.3, textAlign: 'right' })}>80.00 + 1.92 + 46.80 + 0.84</span>
            </div>
            <span style={{ flex: 1 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: '12px 18px 14px', borderTop: `1px solid ${c.border}` }}>
              <Label k={k}>October usage vs included</Label>
              {([
                ['Builds', '1,240 / 1,000 min', 1000 / 1240],
                ['Bandwidth', '812 / 500 GB', 500 / 812],
                ['Invocations', '3.4M / 2M', 2 / 3.4],
              ] as [string, string, number][]).map(([l, v, inc]) => (
                <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={body(k, 11.5, { color: c.muted, lineHeight: 1, flex: 1 })}>{l}</span>
                    <span style={mono(k, 11, { color: c.ink, lineHeight: 1 })}>{v}</span>
                  </span>
                  <span style={{ display: 'flex', height: 6, borderRadius: 3, overflow: 'hidden', gap: 2 }}>
                    <span style={{ width: `${inc * 100}%`, background: tint(c.primary, 70) }} />
                    <span style={{ flex: 1, background: c.accent }} />
                  </span>
                </div>
              ))}
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: tint(c.primary, 70) }} />
                <span style={body(k, 10.5, { color: c.muted, lineHeight: 1 })}>included</span>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c.accent }} />
                <span style={body(k, 10.5, { color: c.muted, lineHeight: 1 })}>billed overage</span>
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: '12px 18px 16px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Info size={13} color={c.muted} />
                <span style={body(k, 12, { color: c.muted, lineHeight: 1.35 })}>
                  Same month on Team: <span style={mono(k, 12, { color: c.ink })}>4 × $45 = $180.00</span>, all usage included. Pro is <span style={mono(k, 12, { color: c.success })}>$50.44</span> cheaper.
                </span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span data-goto="deploys" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={body(k, 12, { color: c.accent, fontWeight: 600, lineHeight: 1 })}>See November usage</span>
                  <ArrowUpRight size={12} color={c.accent} />
                </span>
                <span data-goto="docs" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={body(k, 12, { color: c.accent, fontWeight: 600, lineHeight: 1 })}>How metering works</span>
                  <ArrowUpRight size={12} color={c.accent} />
                </span>
              </span>
            </div>
          </KCard>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 2px' }}>
          <X size={13} color={c.muted} />
          <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>No per-deploy fees. Builds bill per started minute; bandwidth is egress only; Hobby pauses at its limits instead of charging.</span>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- registration ---------- */

export const RELAY_SCREENS: KitScreenDef[] = [
  { id: 'deploys', name: 'Deploys', C: DeploysScreen },
  { id: 'logs', name: 'Logs', C: LogsScreen },
  { id: 'docs', name: 'Docs', C: DocsScreen },
  { id: 'pricing', name: 'Pricing', C: PricingScreen },
];
