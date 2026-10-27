/**
 * Batch 11 — Tool sidebar: the dense side toolbars of pro tools (IDE activity bar + Explorer,
 * labelled design-tool rail + layers) and the chat-history sidebars of AI apps, per platform.
 * Figma-clean construction: every container is flexbox with gap/padding, each text run sits in its
 * own element, and absolute positioning is used only for true overlays (scrims, floating glass, badges).
 * Products, people and files are fictional.
 *
 * kinds: web-ide · web-chat · web-design · ios-glass · ios-drawer · ios-pro · m3-rail-expanded · m3-drawer · m3-rail-list
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, num, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` records inside a pipe list. */
const recs = (spec: ComponentSpec, key: string) => pipes(spec, key).map((s) => s.split('::').map((x) => x.trim()));
const at = (a: string[], i: number, d = '') => a[i] ?? d;

const NW: CSSProperties = { whiteSpace: 'nowrap' };
const TRUNC: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };
const row = (gap = 0, extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'row', alignItems: 'center', gap, ...extra });
const col = (gap = 0, extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...extra });

const IOS_BLUE = '#007aff';
const IOS_SEP = 'rgba(60,60,67,0.18)';
const IOS_SUB = 'rgba(60,60,67,0.6)';
const M = {
  primary: '#6750a4',
  onSurface: '#1d1b20',
  onVar: '#49454f',
  surface: '#fef7ff',
  sc: '#f3edf7',
  scl: '#f7f2fa',
  sch: '#ece6f0',
  sec: '#e8def8',
  onSec: '#1d192b',
  outline: '#79747e',
  outlineVar: '#cac4d0',
  primCont: '#eaddff',
  onPrimCont: '#21005d',
  tertCont: '#ffd8e4',
};

/** Icon centred in a fixed-size box (Figma: fixed frame, centre alignment). */
function IB({ name, box = 24, size = 16, color, stroke = 2, style }: { name: string; box?: number; size?: number; color?: string; stroke?: number; style?: CSSProperties }) {
  return (
    <div data-m="icon" style={{ width: box, height: box, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color, ...style }}>
      <Icon name={name} size={size} strokeWidth={stroke} />
    </div>
  );
}

/** Text in its own element. */
function T({ children, size = 13, w = 400, color, trunc, style, m }: { children: ReactNode; size?: number; w?: number; color?: string; trunc?: boolean; style?: CSSProperties; m?: string }) {
  return (
    <span data-m={m} style={{ fontSize: size, fontWeight: w, color, lineHeight: 1.3, ...(trunc ? { ...TRUNC, flex: '1 1 auto' } : NW), ...style }}>
      {children}
    </span>
  );
}

/** Avatar circle with initials. */
function Avatar({ name, size = 28, bg, color = '#fff' }: { name: string; size?: number; bg: string; color?: string }) {
  const ini = name.split(' ').map((p) => p[0] ?? '').join('').slice(0, 2).toUpperCase();
  return (
    <div data-m="avatar" style={{ width: size, height: size, borderRadius: size, background: bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ ...NW, fontSize: Math.round(size * 0.4), fontWeight: 600, color }}>{ini}</span>
    </div>
  );
}

function StatusBar({ p, ink = '#000', pad = 28 }: { p: Platform; ink?: string; pad?: number }) {
  if (p === 'android')
    return (
      <div data-m="status-bar" style={row(0, { height: 28, padding: '0 18px', justifyContent: 'space-between', color: ink, flexShrink: 0 })}>
        <T size={13} w={500} color={ink}>9:30</T>
        <div style={row(5)}>
          <IB name="Wifi" box={14} size={14} stroke={2.4} />
          <IB name="Signal" box={14} size={14} stroke={2.4} />
          <IB name="BatteryFull" box={16} size={16} />
        </div>
      </div>
    );
  return (
    <div data-m="status-bar" style={row(0, { height: 44, padding: `0 ${pad}px`, justifyContent: 'space-between', color: ink, flexShrink: 0 })}>
      <T size={16} w={600} color={ink}>9:41</T>
      <div style={row(6)}>
        <IB name="Signal" box={16} size={16} stroke={2.6} />
        <IB name="Wifi" box={16} size={16} stroke={2.6} />
        <IB name="BatteryFull" box={22} size={22} stroke={1.8} />
      </div>
    </div>
  );
}

const glass = (a = 0.62): CSSProperties => ({
  background: `rgba(255,255,255,${a})`,
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255,255,255,0.7)',
  boxShadow: '0 18px 40px rgba(15,23,42,0.16), inset 0 1px 0 rgba(255,255,255,0.6)',
});

/* ================================================================== web 1 · IDE activity bar + Explorer */

const FILE_TINT: Record<string, [string, string]> = {
  tsx: ['FileCode', '#4fc1ff'],
  ts: ['FileCode', '#3178c6'],
  json: ['FileJson', '#e8c547'],
  md: ['FileText', '#8fa1b3'],
  css: ['FileType', '#c678dd'],
  env: ['FileCog', '#9aa5b1'],
  svg: ['FileImage', '#f59e0b'],
};

function WebIde({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', '#4f8cff');
  const w = num(spec, 'width', 470);
  const h = num(spec, 'height', 460);
  const rail = recs(spec, 'rail');
  const bottom = recs(spec, 'railBottom');
  const active = str(spec, 'active', 'Explorer');
  const tree = recs(spec, 'tree');
  const BG = '#16171d';
  const PANEL = '#1b1c23';
  const LN = '#272832';
  const TXT = '#c9cdd6';
  const DIM = '#7c818e';
  const git = (g: string) => (g === 'M' ? '#e2b340' : g === 'U' ? '#58c27d' : g === 'D' ? '#f0716b' : DIM);
  const RailBtn = ({ r }: { r: string[] }) => {
    const on = at(r, 0) === active;
    const badge = at(r, 2);
    return (
      <div data-m="rail-item" aria-label={at(r, 0)} style={row(0, { width: 48, height: 44, justifyContent: 'center', position: 'relative', borderLeft: `2px solid ${on ? accent : 'transparent'}`, borderRight: '2px solid transparent', color: on ? '#f2f3f5' : DIM })}>
        <IB name={at(r, 1, 'Circle')} box={24} size={22} stroke={1.5} color={at(r, 1) === 'Sparkles' && !on ? '#b49bff' : undefined} />
        {at(r, 0) === str(spec, 'hoverRail') && (
          <div data-m="tooltip" role="tooltip" style={{ position: 'absolute', left: 50, top: 8, zIndex: 5, ...row(8, { height: 28, padding: '0 8px 0 10px', borderRadius: 6, background: '#2b2d36', border: '1px solid #3a3c47', boxShadow: '0 6px 16px rgba(0,0,0,0.4)' }) }}>
            <T size={12} w={500} color="#e6e8ec">{at(r, 0)}</T>
            <T size={11} w={500} color={DIM}>{at(r, 3)}</T>
          </div>
        )}
        {badge && (
          <div data-m="badge" style={{ position: 'absolute', right: 7, bottom: 6, minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ ...NW, fontSize: 10, fontWeight: 700, color: '#fff' }}>{badge}</span>
          </div>
        )}
      </div>
    );
  };
  return (
    <div data-m-root style={{ width: w, height: h, display: 'flex', flexDirection: 'row', borderRadius: 12, overflow: 'hidden', background: BG, border: '1px solid #262731', fontFamily: PLATFORM_FONT.web, color: TXT }}>
      <div data-m="activity-bar" role="tablist" aria-orientation="vertical" style={col(0, { width: 48, flexShrink: 0, justifyContent: 'space-between', padding: '6px 0', background: BG, borderRight: `1px solid ${LN}` })}>
        <div data-m="rail-top" style={col(2)}>
          {rail.map((r) => (
            <RailBtn key={at(r, 0)} r={r} />
          ))}
        </div>
        <div data-m="rail-bottom" style={col(2)}>
          {bottom.map((r) => (
            <RailBtn key={at(r, 0)} r={r} />
          ))}
        </div>
      </div>
      <div data-m="explorer" style={col(0, { width: num(spec, 'panelWidth', 248), flexShrink: 0, background: PANEL, borderRight: `1px solid ${LN}` })}>
        <div data-m="panel-title" style={row(0, { height: 36, padding: '0 8px 0 16px', justifyContent: 'space-between' })}>
          <T size={11} w={600} color={DIM} style={{ letterSpacing: 0.8 }}>EXPLORER</T>
          <IB name="Ellipsis" box={22} size={15} color={DIM} />
        </div>
        <div data-m="section-header" style={row(4, { height: 26, padding: '0 6px 0 4px' })}>
          <IB name="ChevronDown" box={16} size={14} color={TXT} />
          <T size={11} w={700} color="#e6e8ec" trunc style={{ letterSpacing: 0.4 }}>{str(spec, 'project', 'PROJECT')}</T>
          <div data-m="section-actions" style={row(0)}>
            {['FilePlus', 'FolderPlus', 'RefreshCw', 'ChevronsDownUp'].map((n) => (
              <IB key={n} name={n} box={22} size={14} color={DIM} />
            ))}
          </div>
        </div>
        <div data-m="file-tree" role="tree" style={col(0, { padding: '2px 0' })}>
          {tree.map((r, i) => {
            const depth = +at(r, 0, '0');
            const type = at(r, 1);
            const name = at(r, 2);
            const isActive = at(r, 3) === 'active';
            const g = at(r, 4);
            const dir = type.startsWith('dir');
            const open = type === 'dir-open';
            const ext = dir ? '' : type.replace('file-', '');
            const [ic, tint] = FILE_TINT[ext] ?? ['File', DIM];
            return (
              <div key={i} data-m="tree-item" role="treeitem" aria-selected={isActive || undefined} style={row(0, { height: 22, paddingLeft: 8, paddingRight: 10, background: isActive ? alpha(accent, 0.22) : name === str(spec, 'hover') ? '#24252e' : 'transparent', outline: isActive ? `1px solid ${alpha(accent, 0.7)}` : undefined, outlineOffset: -1 })}>
                <div data-m="indent" style={row(0, { alignSelf: 'stretch' })}>
                  {Array.from({ length: depth }, (_, k) => (
                    <div key={k} data-m="indent-guide" style={row(0, { width: 12, alignSelf: 'stretch', justifyContent: 'center' })}>
                      <div style={{ width: 1, alignSelf: 'stretch', background: '#30323d' }} />
                    </div>
                  ))}
                </div>
                <IB name={dir ? (open ? 'ChevronDown' : 'ChevronRight') : 'Minus'} box={16} size={13} color={dir ? TXT : 'transparent'} />
                <IB name={dir ? (open ? 'FolderOpen' : 'Folder') : ic} box={18} size={14} color={dir ? '#8fa8c8' : tint} />
                <div style={row(6, { flex: '1 1 0', minWidth: 0, paddingLeft: 4 })}>
                  <T size={13} trunc color={g ? git(g) : isActive ? '#ffffff' : TXT}>{name}</T>
                  {g && <T size={11} w={600} color={git(g)} m="git-marker">{g}</T>}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ flex: '1 1 0' }} />
        {pipes(spec, 'collapsed').map((t) => (
          <div key={t} data-m="collapsed-section" style={row(4, { height: 26, padding: '0 6px 0 4px', borderTop: `1px solid ${LN}` })}>
            <IB name="ChevronRight" box={16} size={14} color={TXT} />
            <T size={11} w={700} color="#e6e8ec" style={{ letterSpacing: 0.4 }}>{t}</T>
          </div>
        ))}
        <div data-m="status-strip" style={row(6, { height: 24, padding: '0 10px', background: alpha(accent, 0.18), borderTop: `1px solid ${LN}` })}>
          <IB name="GitBranch" box={14} size={12} color="#dfe6ff" />
          <T size={11} w={500} color="#dfe6ff" trunc>{str(spec, 'branch', 'main')}</T>
          <T size={11} color="#b8c4e6">{str(spec, 'sync', '')}</T>
        </div>
      </div>
      <div data-m="editor" style={col(0, { flex: '1 1 0', minWidth: 0, background: BG })}>
        <div data-m="tab" style={row(6, { height: 36, padding: '0 12px', background: PANEL, borderBottom: `1px solid ${LN}`, borderTop: `1px solid ${accent}` })}>
          <IB name="FileCode" box={16} size={14} color="#4fc1ff" />
          <T size={12} color="#f2f3f5" trunc>{str(spec, 'openFile', 'index.tsx')}</T>
        </div>
        <div data-m="code" style={col(5, { padding: '10px 12px' })}>
          {pipes(spec, 'code').map((c, i) => (
            <T key={i} size={12} color={i % 3 === 0 ? '#c792ea' : i % 3 === 1 ? '#82aaff' : '#9aa0aa'} style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}>{c}</T>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== web 2 · AI chat sidebar */

/** Tiny circular progress ring (SVG inside a fixed box). */
function Ring({ pct, color, size = 14, track = '#e5e2da' }: { pct: number; color: string; size?: number; track?: string }) {
  const r = (size - 3) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div data-m="progress-ring" style={{ width: size, height: size, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={2} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
    </div>
  );
}

/** Small muted count pill. */
function Count({ n, bg = '#efede8', color = '#77736b' }: { n: string; bg?: string; color?: string }) {
  return (
    <div data-m="count" style={row(0, { height: 18, padding: '0 6px', borderRadius: 9, background: bg, justifyContent: 'center', flexShrink: 0 })}>
      <span style={{ ...NW, fontSize: 11, fontWeight: 500, color, fontVariantNumeric: 'tabular-nums' }}>{n}</span>
    </div>
  );
}

function WebChat({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', '#c2410c');
  const w = num(spec, 'width', 460);
  const h = num(spec, 'height', 600);
  const BG = '#fbfbfa';
  const INK = '#1f1d1a';
  const SUB = '#77736b';
  const ICON = '#8d887f';
  const LN = '#ebe8e2';
  const HOV = '#f2f0ec';
  const LBL: CSSProperties = { letterSpacing: '-0.005em' };
  const nav = recs(spec, 'nav');
  const projects = recs(spec, 'projects');
  const starred = pipes(spec, 'starred');
  const recents = recs(spec, 'recents');
  const activeChat = str(spec, 'activeChat');
  const hoverChat = str(spec, 'hoverChat');
  const groups: [string, string[]][] = [];
  recents.forEach((r) => {
    const last = groups[groups.length - 1];
    if (last && last[0] === at(r, 0)) last[1].push(at(r, 1));
    else groups.push([at(r, 0), [at(r, 1)]]);
  });
  const raised: CSSProperties = { background: '#fff', border: `1px solid ${LN}`, boxShadow: '0 1px 2px rgba(31,29,26,0.06)' };
  const Item = ({ t }: { t: string }) => {
    const on = t === activeChat;
    const hov = t === hoverChat;
    return (
      <div data-m={on ? 'chat-item-active' : hov ? 'chat-item-hover' : 'chat-item'} aria-current={on ? 'page' : undefined} style={row(6, { height: 28, padding: '0 6px 0 9px', borderRadius: 7, border: '1px solid transparent', background: hov ? HOV : 'transparent', ...(on ? raised : {}) })}>
        <T size={13} w={500} trunc color={on ? INK : '#4a463f'} style={LBL}>{t}</T>
        {(on || hov) && <IB name="Ellipsis" box={18} size={14} stroke={1.5} color={SUB} />}
      </div>
    );
  };
  const Header = ({ t, icon, open = true, action }: { t: string; icon?: string; open?: boolean; action?: string }) => (
    <div data-m="section-header" style={row(4, { height: 28, padding: '0 6px 0 9px' })}>
      {icon && <IB name={icon} box={12} size={11} stroke={1.5} color={SUB} />}
      <T size={12} w={500} color={SUB}>{t}</T>
      <IB name={open ? 'ChevronDown' : 'ChevronRight'} box={14} size={12} stroke={1.5} color={SUB} />
      <div style={{ flex: '1 1 0' }} />
      {action && <IB name={action} box={18} size={13} stroke={1.5} color={SUB} />}
    </div>
  );
  return (
    <div data-m-root style={{ width: w, height: h, display: 'flex', flexDirection: 'row', borderRadius: 12, overflow: 'hidden', background: '#fff', border: `1px solid ${LN}`, fontFamily: PLATFORM_FONT.web, color: INK }}>
      <div data-m="sidebar" style={col(0, { width: num(spec, 'sidebarWidth', 264), flexShrink: 0, background: BG, borderRight: `1px solid ${LN}` })}>
        <div data-m="header" style={row(8, { height: 48, padding: '0 8px 0 12px', flexShrink: 0 })}>
          <div data-m="app-mark" style={{ width: 22, height: 22, borderRadius: 6, background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
            <Icon name="Sparkles" size={13} strokeWidth={2} />
          </div>
          <T size={14} w={600} color={INK} trunc style={LBL}>{str(spec, 'app', 'Wren')}</T>
          <IB name="PanelLeftClose" box={28} size={16} stroke={1.5} color={ICON} />
        </div>
        <div data-m="actions" style={col(1, { padding: '0 8px 6px', flexShrink: 0 })}>
          <div data-m="new-chat" role="button" style={row(8, { height: 32, padding: '0 6px 0 8px', borderRadius: 8, ...raised })}>
            <IB name="SquarePen" box={18} size={16} stroke={1.5} color={accent} />
            <T size={13} w={500} color={INK} trunc style={LBL}>New chat</T>
            <div data-m="kbd" style={row(0, { height: 20, padding: '0 5px', borderRadius: 5, background: '#f4f2ee', border: `1px solid ${LN}` })}>
              <T size={11} w={500} color={SUB}>⌘K</T>
            </div>
          </div>
          {nav.map((r) => (
            <div key={at(r, 0)} data-m="nav-item" style={row(8, { height: 28, padding: '0 6px 0 8px', borderRadius: 7 })}>
              <IB name={at(r, 1, 'Circle')} box={18} size={16} stroke={1.5} color={ICON} />
              <T size={13} w={500} color="#4a463f" trunc style={LBL}>{at(r, 0)}</T>
              {at(r, 2) && <Count n={at(r, 2)} />}
            </div>
          ))}
        </div>
        <div data-m="scroll" style={col(6, { flex: '1 1 0', minHeight: 0, overflow: 'hidden', padding: '2px 8px' })}>
          {projects.length > 0 && (
            <div data-m="projects" style={col(1)}>
              <Header t="Projects" action="Plus" />
              {projects.map((r) => (
                <div key={at(r, 0)} data-m="project-item" style={row(8, { height: 28, padding: '0 6px 0 8px', borderRadius: 7 })}>
                  <div data-m="project-icon" style={row(0, { width: 18, height: 18, borderRadius: 5, justifyContent: 'center', background: alpha(at(r, 2, '#7c3aed'), 0.14), flexShrink: 0 })}>
                    <span style={{ ...NW, fontSize: 11 }}>{at(r, 1)}</span>
                  </div>
                  <T size={13} w={500} color="#4a463f" trunc style={LBL}>{at(r, 0)}</T>
                  <Ring pct={+at(r, 3, '0')} color={at(r, 2, accent)} />
                </div>
              ))}
            </div>
          )}
          {starred.length > 0 && (
            <div data-m="starred" style={col(1)}>
              <Header t="Starred" icon="Star" />
              {starred.map((t) => (
                <Item key={t} t={t} />
              ))}
            </div>
          )}
          {groups.map(([g, items]) => (
            <div key={g} data-m="group" style={col(1)}>
              <Header t={g} />
              {items.map((t) => (
                <Item key={t} t={t} />
              ))}
            </div>
          ))}
        </div>
        <div data-m="footer" style={col(8, { padding: '8px', borderTop: `1px solid ${LN}`, flexShrink: 0 })}>
          <div data-m="usage-card" style={col(6, { padding: '8px 10px', borderRadius: 8, ...raised })}>
            <div style={row(6)}>
              <T size={12} w={500} color={INK} trunc>{str(spec, 'usageLabel', 'Weekly usage')}</T>
              <T size={12} w={500} color={SUB} style={{ fontVariantNumeric: 'tabular-nums' }}>{num(spec, 'usage', 62)}%</T>
            </div>
            <div data-m="meter" style={row(0, { height: 4, borderRadius: 2, background: '#efede8', overflow: 'hidden' })}>
              <div style={{ width: `${num(spec, 'usage', 62)}%`, alignSelf: 'stretch', background: accent, borderRadius: 2 }} />
            </div>
          </div>
          <div data-m="account" style={row(8, { height: 36, padding: '0 4px 0 6px', borderRadius: 8 })}>
            <div data-m="avatar-wrap" style={{ position: 'relative', flexShrink: 0, display: 'flex' }}>
              <Avatar name={str(spec, 'user', 'Maya Chen')} size={26} bg="#57534e" />
              <div data-m="status-dot" style={{ position: 'absolute', right: -1, bottom: -1, width: 9, height: 9, borderRadius: 5, background: '#22c55e', border: `2px solid ${BG}` }} />
            </div>
            <div style={col(0, { flex: '1 1 0', minWidth: 0 })}>
              <T size={13} w={500} color={INK} trunc style={LBL}>{str(spec, 'user', 'Maya Chen')}</T>
              <T size={11} color={SUB}>{str(spec, 'plan', 'Pro plan')}</T>
            </div>
            <IB name="CircleHelp" box={24} size={15} stroke={1.5} color={ICON} />
            <IB name="ChevronsUpDown" box={20} size={14} stroke={1.5} color={ICON} />
          </div>
        </div>
      </div>
      <div data-m="conversation" style={col(12, { flex: '1 1 0', minWidth: 0, padding: '16px 14px' })}>
        <div data-m="conversation-header" style={row(6)}>
          <T size={13} w={500} color={INK} trunc style={LBL}>{activeChat}</T>
          <IB name="ChevronDown" box={14} size={12} stroke={1.5} color={SUB} />
        </div>
        <div data-m="user-message" style={row(0, { padding: '8px 10px', borderRadius: 12, background: '#f4f2ee', alignSelf: 'flex-end', maxWidth: '100%' })}>
          <T size={12} color={INK} trunc>{str(spec, 'ask', 'Tighten the intro')}</T>
        </div>
        <div data-m="assistant-message" style={col(6)}>
          {pipes(spec, 'reply').map((l, i) => (
            <T key={i} size={12} color="#4a463f" trunc style={{ flex: '0 0 auto' }}>{l}</T>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== web 3 · Labelled tool rail + panel (design tool) */

const LAYER_ICON: Record<string, string> = { frame: 'Frame', text: 'Type', component: 'Component', instance: 'Diamond', group: 'Group', rect: 'Square', image: 'Image', section: 'SquareDashed' };

function WebDesign({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', '#0d99ff');
  const w = num(spec, 'width', 440);
  const h = num(spec, 'height', 560);
  const INK = '#1e1e1e';
  const SUB = '#757575';
  const LN = '#e6e6e6';
  const rail = recs(spec, 'rail');
  const active = str(spec, 'active', 'File');
  const pages = pipes(spec, 'pages');
  const activePage = str(spec, 'activePage', pages[0] ?? '');
  const layers = recs(spec, 'layers');
  return (
    <div data-m-root style={{ width: w, height: h, display: 'flex', flexDirection: 'row', borderRadius: 12, overflow: 'hidden', background: '#f5f5f5', border: `1px solid ${LN}`, fontFamily: PLATFORM_FONT.web, color: INK }}>
      <div data-m="tool-rail" role="tablist" aria-orientation="vertical" style={col(4, { width: 64, flexShrink: 0, alignItems: 'center', padding: '10px 0', background: '#fff', borderRight: `1px solid ${LN}` })}>
        <div data-m="app-menu" style={row(0, { width: 40, height: 40, justifyContent: 'center', borderRadius: 10, background: INK, color: '#fff' })}>
          <IB name="Hexagon" box={20} size={18} color="#fff" />
        </div>
        <div style={{ height: 6, flexShrink: 0 }} />
        {rail.map((r) => {
          const on = at(r, 0) === active;
          return (
            <div key={at(r, 0)} data-m="rail-item" role="tab" aria-selected={on} style={col(3, { width: 56, alignItems: 'center', padding: '4px 0' })}>
              <div data-m="indicator" style={row(0, { width: 40, height: 28, justifyContent: 'center', borderRadius: 8, background: on ? alpha(accent, 0.14) : 'transparent', color: on ? accent : '#444' })}>
                <IB name={at(r, 1, 'Circle')} box={18} size={17} stroke={1.8} />
              </div>
              <T size={11} w={on ? 600 : 500} color={on ? accent : SUB}>{at(r, 0)}</T>
            </div>
          );
        })}
      </div>
      <div data-m="panel" style={col(0, { width: num(spec, 'panelWidth', 240), flexShrink: 0, background: '#fff', borderRight: `1px solid ${LN}` })}>
        <div data-m="file-header" style={row(8, { height: 56, padding: '0 10px 0 14px', borderBottom: `1px solid ${LN}`, flexShrink: 0 })}>
          <div style={col(1, { flex: '1 1 0', minWidth: 0 })}>
            <T size={13} w={600} color={INK} trunc>{str(spec, 'file', 'Untitled')}</T>
            <div style={row(6)}>
              <T size={11} color={SUB}>{str(spec, 'team', 'Drafts')}</T>
              <div data-m="presence" style={row(2)}>
                {recs(spec, 'presence').map((pr) => (
                  <div key={at(pr, 0)} data-m="presence-avatar" style={{ borderRadius: 10, border: `1.5px solid ${at(pr, 1, accent)}`, padding: 1, display: 'flex' }}>
                    <Avatar name={at(pr, 0)} size={14} bg={at(pr, 1, accent)} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <IB name="ChevronDown" box={20} size={14} color={SUB} />
          <IB name="PanelLeft" box={28} size={16} color={SUB} />
        </div>
        <div data-m="pages" style={col(0, { padding: '6px 6px 8px', borderBottom: `1px solid ${LN}`, flexShrink: 0 })}>
          <div data-m="section-header" style={row(0, { height: 30, padding: '0 6px 0 8px', justifyContent: 'space-between' })}>
            <T size={12} w={600} color={INK}>Pages</T>
            <IB name="Plus" box={24} size={14} color={SUB} />
          </div>
          {pages.map((p) => {
            const on = p === activePage;
            return (
              <div key={p} data-m="page-item" aria-current={on ? 'page' : undefined} style={row(6, { height: 28, padding: '0 8px', borderRadius: 6, background: on ? '#f0f0f0' : 'transparent' })}>
                <IB name="Check" box={14} size={12} color={on ? INK : 'transparent'} />
                <T size={12} w={on ? 600 : 400} color={on ? INK : '#444'} trunc>{p}</T>
              </div>
            );
          })}
        </div>
        <div data-m="layers" style={col(0, { padding: '6px 6px', flex: '1 1 0', minHeight: 0, overflow: 'hidden' })}>
          <div data-m="section-header" style={row(0, { height: 30, padding: '0 6px 0 8px', justifyContent: 'space-between' })}>
            <T size={12} w={600} color={INK}>Layers</T>
            <IB name="ListFilter" box={24} size={14} color={SUB} />
          </div>
          {layers.map((r, i) => {
            const depth = +at(r, 0, '0');
            const type = at(r, 1, 'frame');
            const sel = at(r, 3) === 'selected';
            const open = at(r, 3) === 'open' || sel;
            const isParent = type === 'frame' || type === 'group' || type === 'section';
            const tint = type === 'component' || type === 'instance' ? '#9747ff' : sel ? accent : '#555';
            return (
              <div key={i} data-m="layer" aria-selected={sel || undefined} style={row(2, { height: 28, paddingLeft: 4 + depth * 14, paddingRight: 8, borderRadius: 6, background: sel ? alpha(accent, 0.12) : at(r, 2) === str(spec, 'hoverLayer') ? '#f3f3f3' : 'transparent', boxShadow: at(r, 2) === str(spec, 'hoverLayer') ? 'inset 0 0 0 1px #e6e6e6' : undefined })}>
                <IB name={isParent ? (open ? 'ChevronDown' : 'ChevronRight') : 'Minus'} box={14} size={11} color={isParent ? SUB : 'transparent'} />
                <IB name={LAYER_ICON[type] ?? 'Square'} box={18} size={13} color={tint} />
                <T size={12} w={sel || depth === 0 ? 600 : 400} color={type === 'component' || type === 'instance' ? '#7c3aed' : INK} trunc style={{ paddingLeft: 4 }}>{at(r, 2)}</T>
              </div>
            );
          })}
        </div>
      </div>
      <div data-m="canvas" style={col(0, { flex: '1 1 0', minWidth: 0, padding: 14, background: '#f5f5f5' })}>
        <div style={col(6, { padding: 6, borderRadius: 6, border: `1.5px solid ${accent}`, background: '#fff', height: 150 })}>
          <T size={10} w={600} color={accent}>{str(spec, 'canvasLabel', 'Frame')}</T>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== ios 1 · iPad Liquid Glass sidebar */

function IosGlass({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', IOS_BLUE);
  const w = num(spec, 'width', 380);
  const h = num(spec, 'height', 620);
  const sw = num(spec, 'sidebarWidth', 252);
  const chats = recs(spec, 'chats');
  const activeChat = str(spec, 'activeChat');
  const BG = 'radial-gradient(120% 70% at 100% 0%, #dbeafe 0%, transparent 60%), radial-gradient(90% 60% at 80% 100%, #fde4cf 0%, transparent 60%), #f8f7fb';
  return (
    <div data-m-root style={{ width: w, height: h, position: 'relative', display: 'flex', flexDirection: 'column', borderRadius: 24, overflow: 'hidden', background: BG, border: '1px solid #e4e4e7', fontFamily: PLATFORM_FONT.ios, color: '#000' }}>
      <div data-m="content" style={col(12, { flex: '1 1 0', padding: '64px 16px 16px 120px' })}>
        <T size={17} w={600} style={{ alignSelf: 'flex-end' }}>{str(spec, 'contentTitle', activeChat)}</T>
        {recs(spec, 'cards').map((c, i) => (
          <div key={i} data-m="content-card" style={col(4, { height: 120, padding: 14, borderRadius: 22, justifyContent: 'flex-end', alignItems: 'flex-end', background: `linear-gradient(135deg, ${at(c, 1, '#94a3b8')}, ${at(c, 2, '#cbd5e1')})` })}>
            <T size={15} w={600} color="#fff">{at(c, 0)}</T>
          </div>
        ))}
      </div>
      <div data-m="sidebar" role="navigation" style={{ position: 'absolute', left: 10, top: 10, bottom: 10, width: sw, borderRadius: 28, display: 'flex', flexDirection: 'column', gap: 6, padding: '4px 10px 12px', overflow: 'hidden', ...glass(0.58) }}>
        <div data-m="status" style={row(0, { height: 30, padding: '0 10px', justifyContent: 'space-between', flexShrink: 0 })}>
          <T size={14} w={600}>9:41</T>
          <T size={13} w={500} color={IOS_SUB}>Tue 27 Oct</T>
        </div>
        <div data-m="toolbar" style={row(8, { height: 44, justifyContent: 'space-between', flexShrink: 0 })}>
          <div data-m="glass-button" aria-label="Hide sidebar" style={{ ...glass(0.7), width: 40, height: 40, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IB name="PanelLeft" box={20} size={18} color="#1c1c1e" />
          </div>
          <div data-m="new-chat" role="button" style={{ ...glass(0.78), ...row(6, { height: 40, padding: '0 16px 0 12px', borderRadius: 20, color: accent }) }}>
            <IB name="SquarePen" box={20} size={17} />
            <T size={15} w={600} color={accent}>New Chat</T>
          </div>
        </div>
        <div data-m="large-title" style={row(0, { padding: '4px 8px 2px', flexShrink: 0 })}>
          <T size={28} w={700} style={{ letterSpacing: 0.3 }}>{str(spec, 'title', 'Chats')}</T>
        </div>
        <div data-m="search" role="search" style={row(6, { height: 36, padding: '0 10px', borderRadius: 18, background: 'rgba(118,118,128,0.14)', flexShrink: 0 })}>
          <IB name="Search" box={18} size={16} color={IOS_SUB} />
          <T size={16} color={IOS_SUB} trunc>Search</T>
          <IB name="Mic" box={18} size={16} color={IOS_SUB} />
        </div>
        <div data-m="chat-list" role="list" style={col(2, { flex: '1 1 0', minHeight: 0, overflow: 'hidden', paddingTop: 4 })}>
          {chats.map((r) => {
            const on = at(r, 0) === activeChat;
            return (
              <div key={at(r, 0)} data-m="chat-item" role="listitem" aria-current={on || undefined} style={col(2, { padding: '9px 12px', borderRadius: 14, background: on ? alpha(accent, 0.16) : 'transparent' })}>
                <div style={row(8)}>
                  <T size={15} w={on ? 600 : 500} color={on ? accent : '#000'} trunc>{at(r, 0)}</T>
                  <T size={13} color={IOS_SUB}>{at(r, 1)}</T>
                </div>
                {at(r, 2) && <T size={13} color={IOS_SUB} trunc style={{ flex: '0 0 auto' }}>{at(r, 2)}</T>}
              </div>
            );
          })}
        </div>
        <div data-m="footer" style={row(10, { height: 48, padding: '0 8px', flexShrink: 0, borderTop: `0.5px solid ${IOS_SEP}` })}>
          <Avatar name={str(spec, 'user', 'Ana Duarte')} size={30} bg="#8e8e93" />
          <T size={15} w={500} trunc>{str(spec, 'user', 'Ana Duarte')}</T>
          <IB name="Settings" box={24} size={18} color={IOS_SUB} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== ios 2 · iPhone chat-history drawer */

function IosDrawer({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', IOS_BLUE);
  const w = num(spec, 'width', 375);
  const h = num(spec, 'height', 700);
  const dw = Math.round(w * num(spec, 'coverage', 0.85));
  const recents = recs(spec, 'recents');
  const activeChat = str(spec, 'activeChat');
  const shortcuts = recs(spec, 'shortcuts');
  const groups: [string, string[]][] = [];
  recents.forEach((r) => {
    const last = groups[groups.length - 1];
    if (last && last[0] === at(r, 0)) last[1].push(at(r, 1));
    else groups.push([at(r, 0), [at(r, 1)]]);
  });
  return (
    <div data-m-root style={{ width: w, height: h, position: 'relative', display: 'flex', flexDirection: 'column', borderRadius: 44, overflow: 'hidden', background: '#fff', border: '1px solid #e4e4e7', fontFamily: PLATFORM_FONT.ios, color: '#000' }}>
      <div data-m="conversation" style={col(14, { flex: '1 1 0', paddingLeft: dw - 8, paddingRight: 16, paddingTop: 60 })}>
        <T size={17} w={600}>{str(spec, 'app', 'Wren')}</T>
        <T size={15} color="#3a3a3c">{str(spec, 'behind', '')}</T>
      </div>
      <div data-m="scrim" aria-hidden style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.32)' }} />
      <div data-m="drawer" role="navigation" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: dw, background: '#f9f9f9', display: 'flex', flexDirection: 'column', boxShadow: '8px 0 32px rgba(0,0,0,0.18)', borderRadius: '0 22px 22px 0' }}>
        <StatusBar p="ios" pad={30} />
        <div data-m="header" style={row(8, { padding: '6px 16px 10px', flexShrink: 0 })}>
          <div data-m="search" role="search" style={row(6, { flex: '1 1 0', minWidth: 0, height: 36, padding: '0 10px', borderRadius: 10, background: 'rgba(118,118,128,0.12)' })}>
            <IB name="Search" box={18} size={16} color={IOS_SUB} />
            <T size={17} color={IOS_SUB} trunc>Search</T>
          </div>
          <div data-m="new-chat" aria-label="New chat" style={row(0, { width: 36, height: 36, justifyContent: 'center', borderRadius: 18, color: '#000' })}>
            <IB name="SquarePen" box={22} size={20} />
          </div>
        </div>
        <div data-m="shortcuts" style={col(0, { padding: '0 8px 6px', flexShrink: 0 })}>
          {shortcuts.map((r) => (
            <div key={at(r, 0)} data-m="shortcut" style={row(12, { height: 44, padding: '0 10px', borderRadius: 10 })}>
              <IB name={at(r, 1, 'Circle')} box={24} size={19} color="#1c1c1e" />
              <T size={17} trunc>{at(r, 0)}</T>
            </div>
          ))}
        </div>
        <div data-m="recents" style={col(0, { flex: '1 1 0', minHeight: 0, overflow: 'hidden', padding: '0 8px' })}>
          {groups.map(([g, items]) => (
            <div key={g} data-m="group" style={col(0)}>
              <div data-m="group-header" style={row(0, { height: 32, padding: '0 10px', alignItems: 'flex-end', paddingBottom: 6 })}>
                <T size={13} w={600} color={IOS_SUB}>{g}</T>
              </div>
              {items.map((t) => {
                const on = t === activeChat;
                return (
                  <div key={t} data-m="chat-item" aria-current={on || undefined} style={row(0, { height: 44, padding: '0 10px', borderRadius: 10, background: on ? 'rgba(118,118,128,0.14)' : 'transparent' })}>
                    <T size={17} w={on ? 600 : 400} trunc>{t}</T>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div data-m="footer" style={row(10, { height: 60, padding: '0 18px 10px', flexShrink: 0, borderTop: `0.5px solid ${IOS_SEP}` })}>
          <Avatar name={str(spec, 'user', 'Leo Park')} size={32} bg={accent} />
          <div style={col(0, { flex: '1 1 0', minWidth: 0 })}>
            <T size={15} w={600} trunc>{str(spec, 'user', 'Leo Park')}</T>
            <T size={12} color={IOS_SUB}>{str(spec, 'plan', 'Pro plan')}</T>
          </div>
          <IB name="Settings" box={28} size={20} color={IOS_SUB} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== ios 3 · iPad pro-tool sidebar (collapsible sections) */

function IosPro({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', IOS_BLUE);
  const w = num(spec, 'width', 380);
  const h = num(spec, 'height', 620);
  const sw = num(spec, 'sidebarWidth', 300);
  const rows = recs(spec, 'rows');
  const active = str(spec, 'active');
  // Group rows under `#Section::open|collapsed` headers.
  const sections: { title: string; open: boolean; items: string[][] }[] = [];
  rows.forEach((r) => {
    if (at(r, 0).startsWith('#')) sections.push({ title: at(r, 0).slice(1), open: at(r, 1) !== 'collapsed', items: [] });
    else sections[sections.length - 1]?.items.push(r);
  });
  return (
    <div data-m-root style={{ width: w, height: h, display: 'flex', flexDirection: 'row', borderRadius: 24, overflow: 'hidden', background: '#fff', border: '1px solid #e4e4e7', fontFamily: PLATFORM_FONT.ios, color: '#000' }}>
      <div data-m="sidebar" role="navigation" style={col(0, { width: sw, flexShrink: 0, background: '#f2f2f7', borderRight: `0.5px solid ${IOS_SEP}` })}>
        <div data-m="nav-bar" style={row(0, { height: 50, padding: '6px 16px 0', justifyContent: 'space-between', flexShrink: 0 })}>
          <IB name="PanelLeft" box={28} size={20} color={accent} />
          <T size={17} color={accent}>Edit</T>
        </div>
        <div data-m="large-title" style={row(0, { padding: '0 16px 8px', flexShrink: 0 })}>
          <T size={30} w={700} style={{ letterSpacing: 0.2 }}>{str(spec, 'title', 'Library')}</T>
        </div>
        <div data-m="sections" style={col(10, { flex: '1 1 0', minHeight: 0, overflow: 'hidden', padding: '0 12px' })}>
          {sections.map((s) => (
            <div key={s.title} data-m="section" style={col(0)}>
              <div data-m="section-header" role="button" aria-expanded={s.open} style={row(6, { height: 36, padding: '0 6px 0 10px' })}>
                <T size={20} w={700} trunc>{s.title}</T>
                <IB name={s.open ? 'ChevronDown' : 'ChevronRight'} box={20} size={16} stroke={2.6} color={accent} />
              </div>
              {s.open &&
                s.items.map((r) => {
                  const on = at(r, 0) === active;
                  const tint = at(r, 3) || accent;
                  return (
                    <div key={at(r, 0)} data-m="sidebar-row" aria-current={on || undefined} style={row(12, { height: 44, padding: '0 12px 0 10px', borderRadius: 10, background: on ? accent : 'transparent' })}>
                      <IB name={at(r, 1, 'Folder')} box={26} size={20} color={on ? '#fff' : tint} />
                      <T size={17} trunc color={on ? '#fff' : '#000'}>{at(r, 0)}</T>
                      {at(r, 2) && <T size={17} color={on ? 'rgba(255,255,255,0.85)' : IOS_SUB} m="badge">{at(r, 2)}</T>}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
        <div data-m="bottom-toolbar" style={row(0, { height: 50, padding: '0 18px 6px', justifyContent: 'space-between', flexShrink: 0, borderTop: `0.5px solid ${IOS_SEP}`, background: 'rgba(242,242,247,0.9)' })}>
          <IB name="FolderPlus" box={30} size={22} color={accent} />
          <T size={13} color={IOS_SUB}>{str(spec, 'toolbarNote', '')}</T>
          <IB name="SquarePen" box={30} size={22} color={accent} />
        </div>
      </div>
      <div data-m="content" style={col(10, { flex: '1 1 0', minWidth: 0, padding: '58px 14px 0' })}>
        <T size={13} w={600} color={IOS_SUB} trunc style={{ flex: '0 0 auto' }}>{active}</T>
        <div style={{ height: 1, background: IOS_SEP }} />
      </div>
    </div>
  );
}

/* ================================================================== android 1 · M3 Expressive expanded navigation rail */

function M3RailExpanded({ spec }: { spec: ComponentSpec }) {
  const accent = str(spec, 'accent', M.primary);
  const w = num(spec, 'width', 380);
  const h = num(spec, 'height', 640);
  const items = recs(spec, 'items');
  const active = str(spec, 'active');
  const recents = pipes(spec, 'recents');
  const activeChat = str(spec, 'activeChat');
  return (
    <div data-m-root style={{ width: w, height: h, display: 'flex', flexDirection: 'column', borderRadius: 24, overflow: 'hidden', background: M.surface, border: '1px solid #e4e4e7', fontFamily: PLATFORM_FONT.android, color: M.onSurface }}>
      <StatusBar p="android" ink={M.onSurface} />
      <div data-m="layout" style={row(0, { flex: '1 1 0', minHeight: 0, alignItems: 'stretch' })}>
        <div data-m="expanded-rail" role="navigation" style={col(4, { width: num(spec, 'railWidth', 248), flexShrink: 0, padding: '8px 12px 16px', background: M.surface })}>
          <div data-m="rail-header" style={row(4, { height: 56, padding: '0 4px', flexShrink: 0 })}>
            <IB name="PanelLeftClose" box={48} size={22} color={M.onVar} />
            <T size={20} w={500} color={M.onSurface}>{str(spec, 'app', 'Lumen')}</T>
          </div>
          <div data-m="fab-row" style={row(0, { padding: '4px 0 12px', flexShrink: 0 })}>
            <div data-m="extended-fab" role="button" style={row(12, { height: 56, padding: '0 20px 0 16px', borderRadius: 16, background: M.primCont, color: M.onPrimCont, boxShadow: '0 2px 6px rgba(0,0,0,0.12)' })}>
              <IB name="SquarePen" box={24} size={22} />
              <T size={16} w={500} color={M.onPrimCont}>{str(spec, 'fab', 'New chat')}</T>
            </div>
          </div>
          {items.map((r) => {
            const on = at(r, 0) === active;
            return (
              <div key={at(r, 0)} data-m="rail-item" role="tab" aria-selected={on} style={row(12, { height: 56, padding: '0 16px', borderRadius: 28, background: on ? M.sec : 'transparent', flexShrink: 0 })}>
                <IB name={at(r, 1, 'Circle')} box={24} size={22} color={on ? M.onSec : M.onVar} />
                <T size={14} w={on ? 700 : 500} color={on ? M.onSec : M.onVar} trunc>{at(r, 0)}</T>
                {at(r, 2) && <T size={12} w={500} color={M.onVar}>{at(r, 2)}</T>}
              </div>
            );
          })}
          <div data-m="recents" style={col(0, { flex: '1 1 0', minHeight: 0, overflow: 'hidden', paddingTop: 8 })}>
            <div data-m="section-header" style={row(0, { height: 40, padding: '0 16px', alignItems: 'center' })}>
              <T size={14} w={500} color={M.onVar}>Recent</T>
            </div>
            {recents.map((t) => {
              const on = t === activeChat;
              return (
                <div key={t} data-m="recent-item" style={row(0, { height: 40, padding: '0 16px', borderRadius: 20, background: on ? M.sch : 'transparent' })}>
                  <T size={14} w={on ? 500 : 400} color={M.onSurface} trunc>{t}</T>
                </div>
              );
            })}
          </div>
        </div>
        <div data-m="content" style={col(10, { flex: '1 1 0', minWidth: 0, padding: '16px 12px', borderRadius: '28px 0 0 0', background: M.sc })}>
          <T size={14} w={500} color={M.onSurface} trunc style={{ flex: '0 0 auto' }}>{activeChat}</T>
          <div style={{ height: 1, background: M.outlineVar }} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== android 2 · Modal navigation drawer (chat history) */

function M3Drawer({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 360);
  const h = num(spec, 'height', 700);
  const dw = num(spec, 'drawerWidth', 304);
  const items = recs(spec, 'items');
  const active = str(spec, 'active');
  const recents = recs(spec, 'recents');
  const groups: [string, string[]][] = [];
  recents.forEach((r) => {
    const last = groups[groups.length - 1];
    if (last && last[0] === at(r, 0)) last[1].push(at(r, 1));
    else groups.push([at(r, 0), [at(r, 1)]]);
  });
  const Item = ({ label, icon, on, badge }: { label: string; icon?: string; on: boolean; badge?: string }) => (
    <div data-m="drawer-item" aria-current={on ? 'page' : undefined} style={row(12, { height: 56, padding: '0 24px 0 16px', borderRadius: 28, background: on ? M.sec : 'transparent', flexShrink: 0 })}>
      {icon && <IB name={icon} box={24} size={22} color={on ? M.onSec : M.onVar} />}
      <T size={14} w={on ? 600 : 500} color={on ? M.onSec : M.onVar} trunc>{label}</T>
      {badge && <T size={14} w={500} color={M.onVar}>{badge}</T>}
    </div>
  );
  return (
    <div data-m-root style={{ width: w, height: h, position: 'relative', display: 'flex', flexDirection: 'column', borderRadius: 28, overflow: 'hidden', background: M.surface, border: '1px solid #e4e4e7', fontFamily: PLATFORM_FONT.android, color: M.onSurface }}>
      <StatusBar p="android" ink={M.onSurface} />
      <div data-m="top-app-bar" style={row(8, { height: 64, padding: '0 8px 0 4px', flexShrink: 0 })}>
        <IB name="Menu" box={48} size={22} color={M.onVar} />
        <T size={22} color={M.onSurface} trunc>{str(spec, 'app', 'Kite')}</T>
        <IB name="SquarePen" box={48} size={22} color={M.onVar} />
      </div>
      <div data-m="conversation" style={col(12, { flex: '1 1 0', padding: '8px 16px' })}>
        <T size={16} color={M.onVar}>{str(spec, 'behind', '')}</T>
      </div>
      <div data-m="scrim" aria-hidden style={{ position: 'absolute', inset: 0, background: 'rgba(29,27,32,0.32)' }} />
      <div data-m="modal-drawer" role="dialog" aria-label="Chat history" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: dw, display: 'flex', flexDirection: 'column', background: M.scl, borderRadius: '0 16px 16px 0', boxShadow: '0 1px 3px rgba(0,0,0,0.3), 0 4px 8px 3px rgba(0,0,0,0.15)' }}>
        <StatusBar p="android" ink={M.onSurface} />
        <div data-m="drawer-body" style={col(0, { flex: '1 1 0', minHeight: 0, padding: '4px 12px 12px', overflow: 'hidden' })}>
          <div data-m="search" role="search" style={row(12, { height: 48, padding: '0 16px', borderRadius: 24, background: M.sch, flexShrink: 0 })}>
            <IB name="Search" box={24} size={20} color={M.onVar} />
            <T size={16} color={M.onVar} trunc>Search chats</T>
          </div>
          <div style={{ height: 8, flexShrink: 0 }} />
          {items.map((r) => (
            <Item key={at(r, 0)} label={at(r, 0)} icon={at(r, 1)} on={at(r, 0) === active} badge={at(r, 2)} />
          ))}
          <div data-m="divider" style={{ height: 1, background: M.outlineVar, flexShrink: 0, alignSelf: 'stretch' }} />
          {groups.map(([g, list]) => (
            <div key={g} data-m="section" style={col(0, { flexShrink: 0 })}>
              <div data-m="section-header" style={row(0, { height: 48, padding: '0 16px' })}>
                <T size={14} w={500} color={M.onVar}>{g}</T>
              </div>
              {list.map((t) => (
                <Item key={t} label={t} on={t === active} />
              ))}
            </div>
          ))}
        </div>
        <div data-m="footer" style={row(12, { height: 64, padding: '0 16px 0 20px', borderTop: `1px solid ${M.outlineVar}`, flexShrink: 0 })}>
          <Avatar name={str(spec, 'user', 'Rafael Ortiz')} size={32} bg={M.primary} />
          <T size={14} w={500} trunc color={M.onSurface}>{str(spec, 'user', 'Rafael Ortiz')}</T>
          <IB name="Settings" box={40} size={22} color={M.onVar} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== android 3 · Collapsed rail + docked list pane (list-detail) */

function M3RailList({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 380);
  const h = num(spec, 'height', 600);
  const items = recs(spec, 'items');
  const active = str(spec, 'active');
  const list = recs(spec, 'list');
  const selected = str(spec, 'selected');
  return (
    <div data-m-root style={{ width: w, height: h, display: 'flex', flexDirection: 'column', borderRadius: 24, overflow: 'hidden', background: M.surface, border: '1px solid #e4e4e7', fontFamily: PLATFORM_FONT.android, color: M.onSurface }}>
      <StatusBar p="android" ink={M.onSurface} />
      <div data-m="layout" style={row(0, { flex: '1 1 0', minHeight: 0, alignItems: 'stretch' })}>
        <div data-m="nav-rail" role="navigation" style={col(12, { width: 80, flexShrink: 0, alignItems: 'center', padding: '8px 0 16px', background: M.surface })}>
          <IB name="Menu" box={48} size={24} color={M.onVar} />
          <div data-m="fab" role="button" aria-label={str(spec, 'fab', 'New')} style={row(0, { width: 56, height: 56, justifyContent: 'center', borderRadius: 16, background: M.primCont, color: M.onPrimCont, flexShrink: 0 })}>
            <IB name={str(spec, 'fabIcon', 'SquarePen')} box={24} size={22} />
          </div>
          <div style={{ height: 8, flexShrink: 0 }} />
          {items.map((r) => {
            const on = at(r, 0) === active;
            const badge = at(r, 2);
            return (
              <div key={at(r, 0)} data-m="rail-item" role="tab" aria-selected={on} style={col(4, { width: 80, alignItems: 'center' })}>
                <div data-m="indicator" style={row(0, { width: 56, height: 32, justifyContent: 'center', borderRadius: 16, background: on ? M.sec : 'transparent', position: 'relative' })}>
                  <IB name={at(r, 1, 'Circle')} box={24} size={22} color={on ? M.onSec : M.onVar} />
                  {badge && (
                    <div data-m="badge" style={{ position: 'absolute', left: 30, top: 0, minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: '#b3261e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ ...NW, fontSize: 11, fontWeight: 500, color: '#fff' }}>{badge}</span>
                    </div>
                  )}
                </div>
                <T size={12} w={on ? 700 : 500} color={on ? M.onSurface : M.onVar}>{at(r, 0)}</T>
              </div>
            );
          })}
        </div>
        <div data-m="list-pane" style={col(0, { flex: '1 1 0', minWidth: 0, background: M.sc, borderRadius: '24px 0 0 0', padding: '12px 8px 0', overflow: 'hidden' })}>
          <div data-m="search" role="search" style={row(10, { height: 48, padding: '0 6px 0 16px', borderRadius: 24, background: M.sch, flexShrink: 0 })}>
            <IB name="Search" box={20} size={20} color={M.onVar} />
            <T size={15} color={M.onVar} trunc>{str(spec, 'searchHint', 'Search')}</T>
            <Avatar name={str(spec, 'user', 'Iris Nakamura')} size={30} bg={M.primary} />
          </div>
          <div data-m="section-header" style={row(0, { height: 40, padding: '0 12px', flexShrink: 0 })}>
            <T size={14} w={500} color={M.onVar}>{str(spec, 'listTitle', 'Recent')}</T>
          </div>
          <div data-m="list" role="list" style={col(4)}>
            {list.map((r) => {
              const on = at(r, 0) === selected;
              return (
                <div key={at(r, 0)} data-m="list-item" role="listitem" aria-selected={on || undefined} style={row(12, { minHeight: 72, padding: '8px 12px', borderRadius: 16, background: on ? M.sec : M.surface, alignItems: 'flex-start' })}>
                  <div style={row(0, { width: 40, height: 40, justifyContent: 'center', borderRadius: 20, background: on ? M.primary : M.primCont, color: on ? '#fff' : M.onPrimCont, flexShrink: 0 })}>
                    <IB name={at(r, 3, 'MessageSquare')} box={20} size={18} />
                  </div>
                  <div style={col(2, { flex: '1 1 0', minWidth: 0 })}>
                    <div style={row(8)}>
                      <T size={16} w={on ? 600 : 500} color={on ? M.onSec : M.onSurface} trunc>{at(r, 0)}</T>
                      <T size={12} color={M.onVar}>{at(r, 2)}</T>
                    </div>
                    <T size={14} color={M.onVar} trunc style={{ flex: '0 0 auto' }}>{at(r, 1)}</T>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div data-m="detail-pane-edge" style={{ width: num(spec, 'detailPeek', 20), flexShrink: 0, background: M.surface, borderLeft: `8px solid ${M.surface}` }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const KINDS: Record<string, (p: { spec: ComponentSpec }) => ReactNode> = {
  'web-ide': WebIde,
  'web-chat': WebChat,
  'web-design': WebDesign,
  'ios-glass': IosGlass,
  'ios-drawer': IosDrawer,
  'ios-pro': IosPro,
  'm3-rail-expanded': M3RailExpanded,
  'm3-drawer': M3Drawer,
  'm3-rail-list': M3RailList,
};

const DEFAULT_KIND: Record<Platform, string> = { web: 'web-ide', ios: 'ios-glass', android: 'm3-rail-expanded' };

/** Tool sidebar. kinds: web-ide · web-chat · web-design · ios-glass · ios-drawer · ios-pro · m3-rail-expanded · m3-drawer · m3-rail-list */
export function ToolSidebarR({ spec, platform }: RenderProps) {
  const K = KINDS[str(spec, 'kind', DEFAULT_KIND[platform])] ?? KINDS[DEFAULT_KIND[platform]];
  return <>{K({ spec })}</>;
}

export const RENDERERS_B11: Record<string, ComponentType<RenderProps>> = {
  'tool-sidebar': ToolSidebarR,
};
